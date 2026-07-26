import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query } from '@/lib/db';

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const type = searchParams.get('type') || 'dashboard';

  if (type === 'trial_balance') {
    const data = await query<any>(`
      SELECT account_code, account_name, account_type, account_nature,
             CASE WHEN account_nature = 'debit'  THEN ABS(balance) ELSE 0 END AS debit,
             CASE WHEN account_nature = 'credit' THEN ABS(balance) ELSE 0 END AS credit
      FROM chart_of_accounts
      WHERE status = 'active' AND ABS(balance) > 0
      ORDER BY account_code
    `);
    return Response.json({ success: true, data });
  }

  if (type === 'portfolio_aging') {
    const data = await query<any>(`
      SELECT
        CASE
          WHEN days_overdue = 0             THEN 'Current'
          WHEN days_overdue BETWEEN 1  AND 30  THEN '1-30 Days'
          WHEN days_overdue BETWEEN 31 AND 60  THEN '31-60 Days'
          WHEN days_overdue BETWEEN 61 AND 90  THEN '61-90 Days'
          ELSE '90+ Days'
        END AS aging_bucket,
        COUNT(*) AS count,
        SUM(amount_due - amount_paid) AS overdue_amount
      FROM repayment_schedules
      WHERE status IN ('pending','partial','overdue')
      GROUP BY aging_bucket
      ORDER BY aging_bucket
    `);
    return Response.json({ success: true, data });
  }

  if (type === 'income_statement') {
    const income   = await query<any>(`SELECT account_code, account_name, balance FROM chart_of_accounts WHERE account_type = 'income'  AND status = 'active'`);
    const expenses = await query<any>(`SELECT account_code, account_name, balance FROM chart_of_accounts WHERE account_type = 'expense' AND status = 'active'`);
    const totalIncome   = income.reduce((a: number, r: any) => a + Number(r.balance), 0);
    const totalExpenses = expenses.reduce((a: number, r: any) => a + Number(r.balance), 0);
    return Response.json({ success: true, data: { income, expenses, totalIncome, totalExpenses, netIncome: totalIncome - totalExpenses } });
  }

  // Dashboard summary
  const [summary] = await query<any>(`
    SELECT
      (SELECT COALESCE(SUM(approved_amount),0) FROM financing_contracts WHERE status = 'active') AS portfolio,
      (SELECT COALESCE(SUM(outstanding),0)     FROM financing_contracts WHERE status = 'active') AS outstanding,
      (SELECT COUNT(*) FROM customers WHERE status = 'active')                                   AS customers,
      (SELECT COUNT(*) FROM financing_contracts WHERE status = 'active')                          AS active_contracts,
      (SELECT COALESCE(SUM(balance),0) FROM accounts WHERE status = 'active')                    AS savings,
      (SELECT COUNT(*) FROM repayment_schedules WHERE status = 'overdue')                        AS overdue_count,
      (SELECT COALESCE(SUM(amount_due - amount_paid),0) FROM repayment_schedules WHERE status = 'overdue') AS overdue_amount
  `);

  return Response.json({ success: true, data: summary });
}
