import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query, execute, queryOne } from '@/lib/db';
import { generateCode, successResponse, errorResponse } from '@/lib/utils';
import { z } from 'zod';

const AppSchema = z.object({
  customer_id:      z.string().or(z.number()),
  product_id:       z.string().or(z.number()),
  requested_amount: z.string().or(z.number()),
  requested_term:   z.string().or(z.number()).default('12'),
  purpose:          z.string().optional(),
  purpose_category: z.string().optional(),
  business_type:    z.string().optional(),
  repayment_source: z.string().optional(),
  group_id:         z.string().or(z.number()).optional(),
  guarantor_id:     z.string().or(z.number()).optional(),
  collateral_id:    z.string().or(z.number()).optional(),
});

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return errorResponse('Unauthorized', 401);

  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status') || '';
  const where  = status ? `WHERE fa.status = ?` : '';
  const params = status ? [status] : [];

  const apps = await query<any>(`
    SELECT fa.*, CONCAT(c.first_name,' ',c.last_name) AS customer_name,
           fp.product_name, b.branch_name
    FROM financing_applications fa
    JOIN customers c  ON fa.customer_id  = c.customer_id
    JOIN financing_products fp ON fa.product_id  = fp.product_id
    JOIN branches b   ON fa.branch_id    = b.branch_id
    ${where}
    ORDER BY fa.application_date DESC LIMIT 100
  `, params);

  return NextResponse.json(successResponse(apps));
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return errorResponse('Unauthorized', 401);

  try {
    const body   = await req.json();
    const parsed = AppSchema.parse(body);

    const customerId = parseInt(String(parsed.customer_id));
    const productId  = parseInt(String(parsed.product_id));
    const amount     = parseFloat(String(parsed.requested_amount));
    const term       = parseInt(String(parsed.requested_term));

    // Validate customer
    const customer = await queryOne<any>('SELECT customer_id, branch_id FROM customers WHERE customer_id = ? AND status = "active"', [customerId]);
    if (!customer) return errorResponse('Macmiilka ma jiro', 404);

    // Validate product & amount
    const product = await queryOne<any>('SELECT * FROM financing_products WHERE product_id = ? AND status = "active"', [productId]);
    if (!product) return errorResponse('Alaabta ma jirto', 404);
    if (amount < product.minimum_amount) return errorResponse(`Xadka yar waa $${product.minimum_amount}`, 422);
    if (amount > product.maximum_amount) return errorResponse(`Xadka weyn waa $${product.maximum_amount}`, 422);

    const appNo = generateCode('APP-' + new Date().getFullYear() + '-', 4);

    const result = await execute(`
      INSERT INTO financing_applications
        (application_no, customer_id, branch_id, product_id, requested_amount, requested_term,
         purpose, purpose_category, business_type, repayment_source,
         group_id, guarantor_id, collateral_id, credit_officer_id, status, submitted_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,NOW())
    `, [
      appNo, customerId, customer.branch_id || 1, productId,
      amount, term,
      parsed.purpose || null, parsed.purpose_category || null,
      parsed.business_type || null, parsed.repayment_source || null,
      parsed.group_id ? parseInt(String(parsed.group_id)) : null,
      parsed.guarantor_id ? parseInt(String(parsed.guarantor_id)) : null,
      parsed.collateral_id ? parseInt(String(parsed.collateral_id)) : null,
      (session.user as any).id || null,
      'submitted',
    ]);

    return NextResponse.json(
      successResponse({ application_id: result.insertId, application_no: appNo }),
      { status: 201 }
    );
  } catch (err: any) {
    if (err.name === 'ZodError') return errorResponse(err.errors[0].message, 422);
    return errorResponse(err.message || 'Server error', 500);
  }
}
