import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query, execute, queryOne } from '@/lib/db';
import crypto from 'crypto';

function hashPassword(password: string): string {
  const salt = '$mfi$salt$2024$';
  return crypto.createHash('sha256').update(salt + password).digest('hex');
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const users = await query<any>(`
    SELECT u.user_id, u.full_name, u.username, u.email, u.status, u.last_login,
           r.role_name, b.branch_name
    FROM users u
    JOIN roles r ON u.role_id = r.role_id
    LEFT JOIN branches b ON u.branch_id = b.branch_id
    ORDER BY u.created_at DESC
  `);
  return Response.json({ success: true, data: users });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  if ((session.user as any).role !== 'Administrator')
    return Response.json({ success: false, error: 'Fasax ma lihid' }, { status: 403 });

  const { full_name, username, email, password, role_id, branch_id } = await req.json();

  const exists = await queryOne<any>(
    'SELECT user_id FROM users WHERE username = ? OR email = ?',
    [username, email]
  );
  if (exists)
    return Response.json({ success: false, error: 'Username ama email hore waa la isticmaalay' }, { status: 409 });

  const hash   = hashPassword(password);
  const result = await execute(
    'INSERT INTO users (branch_id, role_id, full_name, username, email, password_hash, status) VALUES (?,?,?,?,?,?,?)',
    [branch_id || null, role_id, full_name, username, email, hash, 'active']
  );

  return Response.json({ success: true, data: { user_id: result.insertId } }, { status: 201 });
}
