import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query, execute, queryOne } from '@/lib/db';
import { generateCode } from '@/lib/utils';

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const customerId = searchParams.get('customer_id');

  let sql = `SELECT a.*, CONCAT(c.first_name,' ',c.last_name) AS customer_name,
                    c.phone, at.account_name, b.branch_name
             FROM accounts a
             JOIN customers c  ON a.customer_id  = c.customer_id
             JOIN account_types at ON a.account_type_id = at.account_type_id
             LEFT JOIN branches b ON a.branch_id = b.branch_id`;
  const params: any[] = [];

  if (customerId) {
    sql += ' WHERE a.customer_id = ?';
    params.push(customerId);
  }
  sql += ' ORDER BY a.opened_date DESC LIMIT 100';

  const accounts = await query<any>(sql, params).catch(() => []);
  return Response.json({ success: true, data: accounts });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const { customer_id, account_type_id, branch_id, initial_deposit } = body;

  const customer = await queryOne<any>('SELECT * FROM customers WHERE customer_id = ?', [customer_id]);
  if (!customer) return Response.json({ success: false, error: 'Macmiilka ma jiro' }, { status: 404 });

  const accountNo = generateCode('SAV-', 8);
  const result    = await execute(
    `INSERT INTO accounts (customer_id, branch_id, account_type_id, currency_id, account_no, balance, status, opened_date, opened_by)
     VALUES (?,?,?,1,?,?,?,CURDATE(),?)`,
    [customer_id, branch_id || customer.branch_id || 1, account_type_id || 1,
     accountNo, initial_deposit || 0, 'active', (session.user as any).id]
  );

  if (initial_deposit && parseFloat(initial_deposit) > 0) {
    await execute(
      `INSERT INTO account_transactions (account_id, transaction_type, amount, balance_before, balance_after, narration, teller_id)
       VALUES (?,?,?,0,?,?,?)`,
      [result.insertId, 'deposit', initial_deposit, initial_deposit, 'Furista akoonka', (session.user as any).id]
    );
  }

  return Response.json({ success: true, data: { account_id: result.insertId, account_no: accountNo } }, { status: 201 });
}
