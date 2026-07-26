import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { queryOne, query } from '@/lib/db';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const contract = await queryOne<any>(`
    SELECT fc.*, CONCAT(c.first_name,' ',c.last_name) AS customer_name,
           c.phone, c.customer_no, fp.product_name, fp.profit_rate,
           b.branch_name, u.full_name AS officer_name
    FROM financing_contracts fc
    JOIN customers c ON fc.customer_id = c.customer_id
    JOIN financing_applications fa ON fc.application_id = fa.application_id
    JOIN financing_products fp ON fa.product_id = fp.product_id
    JOIN branches b ON fc.branch_id = b.branch_id
    LEFT JOIN users u ON fc.officer_id = u.user_id
    WHERE fc.contract_id = ?
  `, [params.id]);

  if (!contract) return Response.json({ success: false, error: 'Ma jiro' }, { status: 404 });

  const schedule = await query<any>(
    'SELECT * FROM repayment_schedules WHERE contract_id=? ORDER BY installment_no',
    [params.id]
  );
  const payments = await query<any>(`
    SELECT r.*, pt.payment_type_name, u.full_name AS received_by_name
    FROM repayments r
    LEFT JOIN payment_types pt ON r.payment_type_id = pt.payment_type_id
    LEFT JOIN users u ON r.received_by = u.user_id
    WHERE r.contract_id=? ORDER BY r.payment_date DESC LIMIT 20
  `, [params.id]);

  return Response.json({ success: true, data: { contract, schedule, payments } });
}
