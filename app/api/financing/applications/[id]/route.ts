import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { queryOne, query } from '@/lib/db';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const app = await queryOne<any>(`
    SELECT fa.*,
           CONCAT(c.first_name,' ',c.last_name) AS customer_name, c.phone, c.customer_no,
           fp.product_name, fp.profit_rate, fp.repayment_frequency,
           b.branch_name, u.full_name AS officer_name
    FROM financing_applications fa
    JOIN customers c  ON fa.customer_id = c.customer_id
    JOIN financing_products fp ON fa.product_id = fp.product_id
    JOIN branches b   ON fa.branch_id = b.branch_id
    LEFT JOIN users u ON fa.credit_officer_id = u.user_id
    WHERE fa.application_id = ?
  `, [params.id]);

  if (!app) return Response.json({ success: false, error: 'Ma jiro' }, { status: 404 });
  return Response.json({ success: true, data: app });
}
