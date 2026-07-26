import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { query } from '@/lib/db';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const [summary] = await query<any>(`
    SELECT
      (SELECT COALESCE(SUM(approved_amount),0) FROM financing_contracts WHERE status='active') AS portfolio,
      (SELECT COALESCE(SUM(outstanding),0)     FROM financing_contracts WHERE status='active') AS outstanding,
      (SELECT COUNT(*) FROM customers WHERE status='active')                                   AS customers,
      (SELECT COUNT(*) FROM financing_contracts WHERE status='active')                          AS contracts,
      (SELECT COUNT(*) FROM financing_applications WHERE status IN ('submitted','under_review','in_committee')) AS pending,
      (SELECT COALESCE(SUM(amount_due-amount_paid),0) FROM repayment_schedules WHERE status='overdue') AS overdue_amount,
      (SELECT COUNT(*) FROM repayment_schedules WHERE status='overdue')                        AS overdue_count,
      (SELECT COUNT(*) FROM branches WHERE status='active')                                    AS branches,
      (SELECT COALESCE(SUM(balance),0) FROM accounts WHERE status='active')                   AS savings
  `).catch(() => [{}]);

  const recentApps = await query<any>(`
    SELECT fa.application_no, CONCAT(c.first_name,' ',c.last_name) AS customer_name,
           fp.product_name, fa.requested_amount, fa.status, fa.application_date
    FROM financing_applications fa
    JOIN customers c ON fa.customer_id=c.customer_id
    JOIN financing_products fp ON fa.product_id=fp.product_id
    ORDER BY fa.application_date DESC LIMIT 7
  `).catch(() => []);

  const monthlyTrend = await query<any>(`
    SELECT DATE_FORMAT(contract_date,'%b') AS month,
           COALESCE(SUM(approved_amount),0) AS disbursed,
           COALESCE(SUM(approved_amount - outstanding),0) AS collected
    FROM financing_contracts
    WHERE contract_date >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
    GROUP BY MONTH(contract_date), DATE_FORMAT(contract_date,'%b')
    ORDER BY MONTH(contract_date)
  `).catch(() => []);

  const portfolioByProduct = await query<any>(`
    SELECT pg.group_name AS name, COUNT(*) AS contracts,
           COALESCE(SUM(fc.approved_amount),0) AS amount
    FROM financing_contracts fc
    JOIN financing_applications fa ON fc.application_id=fa.application_id
    JOIN financing_products fp ON fa.product_id=fp.product_id
    JOIN product_groups pg ON fp.product_group_id=pg.product_group_id
    WHERE fc.status='active'
    GROUP BY pg.product_group_id, pg.group_name
  `).catch(() => []);

  return Response.json({
    success: true,
    data: { summary: summary || {}, recentApps, monthlyTrend, portfolioByProduct }
  });
}
