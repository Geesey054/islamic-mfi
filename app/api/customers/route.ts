import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query, execute, queryOne } from '@/lib/db';
import { generateCode, successResponse, errorResponse } from '@/lib/utils';
import { z } from 'zod';

const CustomerSchema = z.object({
  first_name:     z.string().min(2),
  last_name:      z.string().min(2),
  gender:         z.enum(['male', 'female']),
  date_of_birth:  z.string().optional(),
  phone:          z.string().min(9),
  phone_alt:      z.string().optional(),
  email:          z.string().email().optional().or(z.literal('')),
  national_id:    z.string().optional(),
  address:        z.string().optional(),
  city:           z.string().optional(),
  district:       z.string().optional(),
  customer_type:  z.enum(['individual', 'group', 'sme', 'corporate']).default('individual'),
  occupation:     z.string().optional(),
  monthly_income: z.string().optional(),
  branch_id:      z.string().or(z.number()).optional(),
});

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return errorResponse('Unauthorized', 401);

  const { searchParams } = new URL(req.url);
  const q     = searchParams.get('q') || '';
  const page  = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '50');
  const offset = (page - 1) * limit;
  const like  = `%${q}%`;

  const customers = await query<any>(`
    SELECT c.customer_id, c.customer_no, c.first_name, c.last_name, c.gender,
           c.phone, c.customer_type, c.kyc_status, c.status, c.created_at,
           b.branch_name
    FROM customers c
    LEFT JOIN branches b ON c.branch_id = b.branch_id
    WHERE c.first_name LIKE ? OR c.last_name LIKE ? OR c.customer_no LIKE ? OR c.phone LIKE ?
    ORDER BY c.created_at DESC
    LIMIT ? OFFSET ?
  `, [like, like, like, like, limit, offset]);

  const [{ total }] = await query<any>(`
    SELECT COUNT(*) AS total FROM customers
    WHERE first_name LIKE ? OR last_name LIKE ? OR customer_no LIKE ? OR phone LIKE ?
  `, [like, like, like, like]);

  return NextResponse.json(successResponse(customers, undefined, total));
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return errorResponse('Unauthorized', 401);

  try {
    const body   = await req.json();
    const parsed = CustomerSchema.parse(body);

    // Check duplicate phone
    const exists = await queryOne<any>('SELECT customer_id FROM customers WHERE phone = ?', [parsed.phone]);
    if (exists) return errorResponse('Telefoonkan hore waa la diwaan geliyay', 409);

    // Generate customer number
    const customerNo = generateCode('CST-' + new Date().getFullYear() + '-', 4);

    const result = await execute(`
      INSERT INTO customers
        (customer_no, branch_id, first_name, last_name, gender, date_of_birth,
         phone, phone_alt, email, national_id, address, city, district,
         customer_type, occupation, monthly_income, kyc_status, status, created_by)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    `, [
      customerNo,
      parsed.branch_id ? parseInt(String(parsed.branch_id)) : 1,
      parsed.first_name, parsed.last_name, parsed.gender,
      parsed.date_of_birth || null,
      parsed.phone, parsed.phone_alt || null,
      parsed.email || null, parsed.national_id || null,
      parsed.address || null, parsed.city || null, parsed.district || null,
      parsed.customer_type, parsed.occupation || null,
      parsed.monthly_income ? parseFloat(parsed.monthly_income) : null,
      'pending', 'active',
      (session.user as any).id || null,
    ]);

    return NextResponse.json(successResponse({ customer_id: result.insertId, customer_no: customerNo }), { status: 201 });
  } catch (err: any) {
    if (err.name === 'ZodError') return errorResponse(err.errors[0].message, 422);
    return errorResponse(err.message || 'Server error', 500);
  }
}
