import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query, transaction } from '@/lib/db';

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const schedules = await query<any>(`
    SELECT rs.schedule_id, rs.contract_id, rs.installment_no, rs.due_date,
           rs.amount_due, rs.amount_paid, rs.balance, rs.status,
           CASE WHEN rs.amount_paid < rs.amount_due AND CURDATE() > rs.due_date
                THEN DATEDIFF(CURDATE(), rs.due_date) ELSE 0 END AS days_overdue,
           fc.contract_no,
           CONCAT(c.first_name,' ',c.last_name) AS customer_name, c.phone
    FROM repayment_schedules rs
    JOIN financing_contracts fc ON rs.contract_id = fc.contract_id
    JOIN customers c ON fc.customer_id = c.customer_id
    WHERE rs.status IN ('pending','partial','overdue')
      AND fc.status = 'active'
    ORDER BY rs.due_date ASC
    LIMIT 100
  `).catch(() => []);

  return Response.json({ success: true, data: schedules });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const { schedule_id, contract_id, amount_paid, payment_type_id, reference_no, notes } = await req.json();

  if (!schedule_id || !contract_id || !amount_paid) {
    return Response.json({ success: false, error: 'Xogta oo dhammi kama jiraan' }, { status: 422 });
  }

  try {
    const schedules = await query<any>('SELECT * FROM repayment_schedules WHERE schedule_id = ?', [schedule_id]);
    if (!schedules.length) return Response.json({ success: false, error: 'Jadwalka ma jiro' }, { status: 404 });
    const schedule = schedules[0];

    await transaction(async (conn) => {
      const newPaid   = Number(schedule.amount_paid) + Number(amount_paid);
      const newBalance = Math.max(0, Number(schedule.amount_due) - newPaid);
      const newStatus  = newBalance <= 0 ? 'paid' : 'partial';

      await conn.execute(
        'UPDATE repayment_schedules SET amount_paid=?, balance=?, status=?, paid_date=CURDATE() WHERE schedule_id=?',
        [newPaid, newBalance, newStatus, schedule_id]
      );
      await conn.execute(
        `INSERT INTO repayments (schedule_id, contract_id, payment_type_id, amount_paid, payment_date, reference_no, received_by)
         VALUES (?,?,?,?,NOW(),?,?)`,
        [schedule_id, contract_id, payment_type_id || 1, amount_paid, reference_no || null, (session.user as any).id || null]
      );
      await conn.execute(
        'UPDATE financing_contracts SET outstanding = outstanding - ? WHERE contract_id = ?',
        [amount_paid, contract_id]
      );
      const [r]: any = await conn.execute(
        `SELECT COUNT(*) AS pending FROM repayment_schedules WHERE contract_id=? AND status NOT IN ('paid','waived')`,
        [contract_id]
      );
      if (r[0]?.pending === 0) {
        await conn.execute(`UPDATE financing_contracts SET status='completed' WHERE contract_id=?`, [contract_id]);
      }
    });

    return Response.json({ success: true, message: 'Lacag bixinta waa la diiwaangeliyay' });
  } catch (err: any) {
    return Response.json({ success: false, error: err.message }, { status: 500 });
  }
}
