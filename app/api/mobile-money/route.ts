import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query, execute } from '@/lib/db';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const wallets = await query<any>(`
    SELECT mw.*, CONCAT(c.first_name,' ',c.last_name) AS customer_name
    FROM mobile_wallets mw JOIN customers c ON mw.customer_id = c.customer_id
    ORDER BY mw.created_at DESC LIMIT 50
  `).catch(() => []);

  const transactions = await query<any>(`
    SELECT mmt.*, CONCAT(c.first_name,' ',c.last_name) AS customer_name
    FROM mobile_money_transactions mmt JOIN customers c ON mmt.customer_id = c.customer_id
    ORDER BY mmt.transaction_date DESC LIMIT 20
  `).catch(() => []);

  return Response.json({ success: true, data: { wallets, transactions } });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const { customer_id, provider, phone_number } = await req.json();
  const result = await execute(
    'INSERT INTO mobile_wallets (customer_id, provider, phone_number, status) VALUES (?,?,?,?)',
    [customer_id, provider, phone_number, 'active']
  );
  return Response.json({ success: true, data: { wallet_id: result.insertId } }, { status: 201 });
}
