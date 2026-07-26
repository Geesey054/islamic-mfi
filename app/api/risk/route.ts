import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query, execute } from '@/lib/db';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const assessments = await query<any>(`
    SELECT ra.*, rc.category_name FROM risk_assessments ra
    JOIN risk_categories rc ON ra.category_id = rc.category_id
    ORDER BY ra.assessed_at DESC LIMIT 20
  `).catch(() => []);

  const events = await query<any>(`
    SELECT re.*, rc.category_name FROM risk_events re
    JOIN risk_categories rc ON re.category_id = rc.category_id
    ORDER BY re.reported_at DESC LIMIT 15
  `).catch(() => []);

  return Response.json({ success: true, data: { assessments, events } });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const { title, category_id, severity, description } = await req.json();
  const result = await execute(
    `INSERT INTO risk_events (category_id, title, description, severity, reported_by, status)
     VALUES (?,?,?,?,?,?)`,
    [category_id || 1, title, description || null, severity || 'medium', (session.user as any).id || null, 'open']
  );
  return Response.json({ success: true, data: { event_id: result.insertId } }, { status: 201 });
}
