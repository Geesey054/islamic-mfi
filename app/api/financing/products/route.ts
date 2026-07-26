import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query, execute } from '@/lib/db';
import { successResponse, errorResponse } from '@/lib/utils';

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return errorResponse('Unauthorized', 401);

  const products = await query<any>(`
    SELECT fp.*, pg.group_name, pg.sharia_contract, c.currency_code
    FROM financing_products fp
    JOIN product_groups pg ON fp.product_group_id = pg.product_group_id
    JOIN currencies c ON fp.currency_id = c.currency_id
    WHERE fp.status = 'active'
    ORDER BY fp.product_name
  `);
  return NextResponse.json(successResponse(products));
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return errorResponse('Unauthorized', 401);
  if ((session.user as any).role !== 'Administrator') return errorResponse('Fasax ma lihid', 403);

  const body = await req.json();
  const result = await execute(`
    INSERT INTO financing_products
      (product_group_id, currency_id, funding_source_id, product_code, product_name,
       minimum_amount, maximum_amount, profit_rate, repayment_frequency,
       minimum_term, maximum_term, requires_guarantor, requires_collateral, status, created_by)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  `, [
    body.product_group_id, body.currency_id || 1, body.funding_source_id || 1,
    body.product_code, body.product_name,
    body.minimum_amount, body.maximum_amount, body.profit_rate,
    body.repayment_frequency || 'monthly',
    body.minimum_term || 1, body.maximum_term || 24,
    body.requires_guarantor ? 1 : 0, body.requires_collateral ? 1 : 0,
    body.status || 'draft',
    (session.user as any).id,
  ]);

  return NextResponse.json(successResponse({ product_id: result.insertId }), { status: 201 });
}
