import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query, execute, transaction } from '@/lib/db';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const accounts = await query<any>(`
    SELECT sa.*, sp.share_product_name, sp.nominal_value,
           CONCAT(c.first_name,' ',c.last_name) AS customer_name
    FROM share_accounts sa
    JOIN share_products sp ON sa.share_product_id = sp.share_product_id
    JOIN customers c ON sa.customer_id = c.customer_id
    WHERE sa.status = 'active'
    ORDER BY sa.total_value DESC
  `).catch(() => []);

  return Response.json({ success: true, data: accounts });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const { customer_id, shares, price_per_share } = await req.json();
  const amount = shares * price_per_share;

  // Get or create share account
  const existing = await query<any>(
    'SELECT share_account_id FROM share_accounts WHERE customer_id = ? AND share_product_id = 1',
    [customer_id]
  );

  let shareAccountId: number;
  if (existing.length > 0) {
    shareAccountId = existing[0].share_account_id;
    await execute(
      'UPDATE share_accounts SET total_shares = total_shares + ?, total_value = total_value + ? WHERE share_account_id = ?',
      [shares, amount, shareAccountId]
    );
  } else {
    const r = await execute(
      'INSERT INTO share_accounts (customer_id, share_product_id, total_shares, total_value, status) VALUES (?,1,?,?,?)',
      [customer_id, shares, amount, 'active']
    );
    shareAccountId = r.insertId;
  }

  await execute(
    'INSERT INTO share_transactions (share_account_id, transaction_type, shares, price_per_share, amount, processed_by) VALUES (?,?,?,?,?,?)',
    [shareAccountId, 'purchase', shares, price_per_share, amount, (session.user as any).id || null]
  );

  return Response.json({ success: true, data: { share_account_id: shareAccountId } }, { status: 201 });
}
