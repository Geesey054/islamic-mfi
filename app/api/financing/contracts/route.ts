import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query, execute, queryOne, transaction } from '@/lib/db';
import { generateContractNo, calculateMurabahaSchedule } from '@/lib/utils';

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const customerId = searchParams.get('customer_id');

  let sql = `SELECT fc.contract_id, fc.contract_no, fc.approved_amount, fc.outstanding,
                    fc.total_payable, fc.maturity_date, fc.status, fc.disbursement_date,
                    fc.profit_amount, fc.profit_rate, fc.term_months, fc.contract_date,
                    CONCAT(c.first_name,' ',c.last_name) AS customer_name, c.phone, c.customer_no,
                    fp.product_name, b.branch_name
             FROM financing_contracts fc
             JOIN customers c ON fc.customer_id = c.customer_id
             JOIN financing_applications fa ON fc.application_id = fa.application_id
             JOIN financing_products fp ON fa.product_id = fp.product_id
             JOIN branches b ON fc.branch_id = b.branch_id`;
  const params: any[] = [];
  if (customerId) { sql += ' WHERE fc.customer_id = ?'; params.push(customerId); }
  sql += ' ORDER BY fc.created_at DESC LIMIT 100';

  const contracts = await query<any>(sql, params).catch(() => []);
  return Response.json({ success: true, data: contracts });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const { application_id, disbursement_mode } = await req.json();

  const app = await queryOne<any>(`
    SELECT fa.*, fp.profit_rate, fp.repayment_frequency, c.branch_id AS cust_branch
    FROM financing_applications fa
    JOIN financing_products fp ON fa.product_id = fp.product_id
    JOIN customers c ON fa.customer_id = c.customer_id
    WHERE fa.application_id = ? AND fa.status = 'approved'
  `, [application_id]);

  if (!app) return Response.json({ success: false, error: 'Codsigu ma jiro ama weli la ansixin' }, { status: 404 });

  const exists = await queryOne<any>('SELECT contract_id FROM financing_contracts WHERE application_id = ?', [application_id]);
  if (exists) return Response.json({ success: false, error: 'Heshiis horeyba waa la sameeyay' }, { status: 409 });

  const contractNo = generateContractNo();
  const startDate  = new Date();
  const { totalProfit, totalPayable, schedule } = calculateMurabahaSchedule(
    app.requested_amount, app.profit_rate, app.requested_term, startDate
  );
  const maturityDate   = new Date(startDate);
  maturityDate.setMonth(maturityDate.getMonth() + app.requested_term);
  const firstPayment   = schedule[0]?.due_date || maturityDate;

  try {
    const contractId = await transaction(async (conn) => {
      const [r] = await conn.execute(`
        INSERT INTO financing_contracts
          (application_id, branch_id, customer_id, contract_no, approved_amount,
           profit_amount, total_payable, outstanding, profit_rate, term_months, frequency,
           contract_date, first_payment_date, maturity_date, disbursement_date,
           disbursement_mode, disbursed_amount, status, officer_id)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,CURDATE(),?,?,CURDATE(),?,?,?,?)
      `, [application_id, app.branch_id || 1, app.customer_id, contractNo,
          app.requested_amount, totalProfit, totalPayable, totalPayable,
          app.profit_rate, app.requested_term, app.repayment_frequency || 'monthly',
          firstPayment.toISOString().split('T')[0], maturityDate.toISOString().split('T')[0],
          disbursement_mode || 'cash', app.requested_amount, 'active',
          (session.user as any).id || null]) as any;
      const cid = r.insertId;
      for (const inst of schedule) {
        await conn.execute(
          `INSERT INTO repayment_schedules (contract_id, installment_no, due_date, amount_due, principal_due, profit_due, balance, status)
           VALUES (?,?,?,?,?,?,?,?)`,
          [cid, inst.installment_no, inst.due_date.toISOString().split('T')[0],
           inst.amount_due, inst.principal_portion, inst.profit_portion, inst.amount_due, 'pending']
        );
      }
      await conn.execute(`UPDATE financing_applications SET status='disbursed' WHERE application_id=?`, [application_id]);
      return cid;
    });
    return Response.json({ success: true, data: { contract_id: contractId, contract_no: contractNo } }, { status: 201 });
  } catch (err: any) {
    return Response.json({ success: false, error: err.message }, { status: 500 });
  }
}
