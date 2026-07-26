import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query, execute, transaction } from '@/lib/db';
import { generateCode } from '@/lib/utils';

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const type = searchParams.get('type');

  if (type === 'accounts') {
    const accounts = await query<any>(`
      SELECT * FROM chart_of_accounts WHERE status = 'active' ORDER BY account_code
    `);
    return Response.json({ success: true, data: accounts });
  }

  const journals = await query<any>(`
    SELECT j.*, u.full_name AS posted_by_name,
           SUM(d.debit) AS total_debit, SUM(d.credit) AS total_credit
    FROM gl_journals j
    LEFT JOIN users u ON j.posted_by = u.user_id
    LEFT JOIN gl_journal_details d ON j.journal_id = d.journal_id
    GROUP BY j.journal_id
    ORDER BY j.journal_date DESC LIMIT 50
  `);
  return Response.json({ success: true, data: journals });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const { description, journal_date, lines } = await req.json();

  if (!lines || lines.length < 2) {
    return Response.json({ success: false, error: 'Xad yaraan 2 sadar ayaa loo baahan yahay' }, { status: 422 });
  }

  const totalDebit  = lines.reduce((a: number, l: any) => a + (l.debit  || 0), 0);
  const totalCredit = lines.reduce((a: number, l: any) => a + (l.credit || 0), 0);

  if (Math.abs(totalDebit - totalCredit) > 0.01) {
    return Response.json({ success: false, error: 'Debit iyo Credit waa iswaafajin' }, { status: 422 });
  }

  const refNo = generateCode('JRN-', 6);

  const journalId = await transaction(async (conn) => {
    const [r] = await conn.execute(`
      INSERT INTO gl_journals (reference_no, journal_type, journal_date, description, posted_by, status)
      VALUES (?,?,?,?,?,'posted')
    `, [refNo, 'manual', journal_date || new Date().toISOString().split('T')[0], description, (session.user as any).id]) as any;

    const jId = r.insertId;

    for (const line of lines) {
      await conn.execute(`
        INSERT INTO gl_journal_details (journal_id, gl_account_id, debit, credit, narration)
        VALUES (?,?,?,?,?)
      `, [jId, line.gl_account_id, line.debit || 0, line.credit || 0, line.narration || null]);

      // Update account balance
      const delta = (line.debit || 0) - (line.credit || 0);
      await conn.execute(
        'UPDATE chart_of_accounts SET balance = balance + ? WHERE gl_account_id = ?',
        [delta, line.gl_account_id]
      );
    }

    return jId;
  });

  return Response.json({ success: true, data: { journal_id: journalId, reference_no: refNo } }, { status: 201 });
}
