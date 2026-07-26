import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { queryOne, execute } from '@/lib/db';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const customer = await queryOne<any>(
    `SELECT c.*, b.branch_name, r.role_name
     FROM customers c
     LEFT JOIN branches b ON c.branch_id = b.branch_id
     LEFT JOIN users u ON c.created_by = u.user_id
     LEFT JOIN roles r ON u.role_id = r.role_id
     WHERE c.customer_id = ?`,
    [params.id]
  );
  if (!customer) return Response.json({ success: false, error: 'Ma jiro' }, { status: 404 });
  return Response.json({ success: true, data: customer });
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  await execute(
    `UPDATE customers SET first_name=?, last_name=?, gender=?, date_of_birth=?,
     phone=?, phone_alt=?, email=?, national_id=?, address=?, city=?, district=?,
     customer_type=?, occupation=?, monthly_income=?, updated_at=NOW()
     WHERE customer_id=?`,
    [
      body.first_name, body.last_name, body.gender, body.date_of_birth || null,
      body.phone, body.phone_alt || null, body.email || null, body.national_id || null,
      body.address || null, body.city || null, body.district || null,
      body.customer_type, body.occupation || null,
      body.monthly_income ? parseFloat(body.monthly_income) : null,
      params.id,
    ]
  );
  return Response.json({ success: true, message: 'Waa la cusboonaysiiyay' });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  const { kyc_status, status } = await req.json();
  if (kyc_status) await execute('UPDATE customers SET kyc_status=? WHERE customer_id=?', [kyc_status, params.id]);
  if (status)     await execute('UPDATE customers SET status=? WHERE customer_id=?',     [status,     params.id]);
  return Response.json({ success: true });
}
