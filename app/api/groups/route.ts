import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query, execute } from '@/lib/db';
import { generateCode } from '@/lib/utils';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const groups = await query<any>(`
    SELECT g.*, b.branch_name,
           COUNT(gm.member_id) AS member_count,
           CONCAT(c.first_name,' ',c.last_name) AS leader_name
    FROM \`groups\` g
    LEFT JOIN branches b ON g.branch_id = b.branch_id
    LEFT JOIN group_members gm ON g.group_id = gm.group_id AND gm.status = 'active'
    LEFT JOIN customers c ON g.group_leader = c.customer_id
    GROUP BY g.group_id
    ORDER BY g.created_at DESC
  `);
  return Response.json({ success: true, data: groups });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const groupCode = generateCode('GRP-', 4);

  const result = await execute(
    `INSERT INTO \`groups\` (branch_id, group_code, group_name, meeting_day, status)
     VALUES (?,?,?,?,?)`,
    [body.branch_id || 1, groupCode, body.group_name, body.meeting_day || null, 'active']
  );
  return Response.json({ success: true, data: { group_id: result.insertId, group_code: groupCode } }, { status: 201 });
}
