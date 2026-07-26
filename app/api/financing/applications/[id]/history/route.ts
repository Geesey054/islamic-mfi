import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query } from '@/lib/db';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const history = await query<any>(`
    SELECT ah.*, u.full_name AS actioned_by, al.level_name
    FROM approval_history ah
    JOIN approval_workflows aw ON ah.workflow_id = aw.workflow_id
    JOIN approval_levels al    ON aw.level_id    = al.level_id
    LEFT JOIN users u          ON ah.action_by   = u.user_id
    WHERE aw.application_id = ?
    ORDER BY ah.action_date DESC
  `, [params.id]).catch(() => []);

  return Response.json({ success: true, data: history });
}
