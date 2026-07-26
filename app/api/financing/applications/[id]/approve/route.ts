import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { execute, queryOne, transaction } from '@/lib/db';
import { errorResponse, successResponse } from '@/lib/utils';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return errorResponse('Unauthorized', 401);

  const { action, comments } = await req.json();
  const appId = parseInt(params.id);
  const userId = parseInt((session.user as any).id || '1');

  const app = await queryOne<any>('SELECT * FROM financing_applications WHERE application_id = ?', [appId]);
  if (!app) return errorResponse('Codsigu ma jiro', 404);

  const statusMap: Record<string, string> = {
    forward_to_review:     'under_review',
    forward_to_committee:  'in_committee',
    approved:              'approved',
    rejected:              'rejected',
  };

  const newStatus = statusMap[action];
  if (!newStatus) return errorResponse('Falka ma aqoon', 400);

  await transaction(async (conn) => {
    // Update application status
    await conn.execute('UPDATE financing_applications SET status = ?, decided_at = NOW() WHERE application_id = ?', [newStatus, appId]);

    // Get or create workflow
    let wf = await queryOne<any>('SELECT workflow_id FROM approval_workflows WHERE application_id = ? LIMIT 1', [appId]);
    if (!wf) {
      const [r] = await conn.execute(
        'INSERT INTO approval_workflows (application_id, level_id, assigned_to, status) VALUES (?, 1, ?, ?)',
        [appId, userId, newStatus === 'approved' ? 'approved' : newStatus === 'rejected' ? 'rejected' : 'pending']
      ) as any;
      wf = { workflow_id: r.insertId };
    }

    // Log history
    const histAction = action === 'approved' ? 'approved' : action === 'rejected' ? 'rejected' : 'approved';
    await conn.execute(
      'INSERT INTO approval_history (workflow_id, action, action_by, comments) VALUES (?,?,?,?)',
      [wf.workflow_id, histAction, userId, comments || null]
    );
  });

  return NextResponse.json(successResponse({ status: newStatus }));
}
