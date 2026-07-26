import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query, execute } from '@/lib/db';
import { generateCode } from '@/lib/utils';

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  const branches = await query<any>('SELECT * FROM branches WHERE status = "active" ORDER BY branch_name');
  return Response.json({ success: true, data: branches });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  const body = await req.json();
  const branchCode = generateCode('BRN', 3);
  const result = await execute(
    'INSERT INTO branches (branch_code, branch_name, address, city, phone, email, status) VALUES (?,?,?,?,?,?,?)',
    [branchCode, body.branch_name, body.address || null, body.city || null, body.phone || null, body.email || null, 'active']
  );
  return Response.json({ success: true, data: { branch_id: result.insertId } }, { status: 201 });
}
