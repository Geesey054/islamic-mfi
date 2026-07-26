import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query } from '@/lib/db';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const groups = await query<any>('SELECT * FROM product_groups WHERE status = "active" ORDER BY group_name');
  return Response.json({ success: true, data: groups });
}
