import { query } from '@/lib/db';
import Link from 'next/link';
import { Plus, Search, Users } from 'lucide-react';

async function getCustomers(search = '') {
  const like = `%${search}%`;
  return query<any>(`
    SELECT c.customer_id, c.customer_no, c.first_name, c.last_name, c.gender,
           c.phone, c.customer_type, c.kyc_status, c.status, c.created_at,
           b.branch_name,
           (SELECT COUNT(*) FROM financing_contracts fc WHERE fc.customer_id = c.customer_id AND fc.status='active') AS active_loans,
           (SELECT COALESCE(SUM(a.balance),0) FROM accounts a WHERE a.customer_id=c.customer_id AND a.status='active') AS savings_balance
    FROM customers c
    LEFT JOIN branches b ON c.branch_id = b.branch_id
    WHERE c.first_name LIKE ? OR c.last_name LIKE ? OR c.customer_no LIKE ? OR c.phone LIKE ?
    ORDER BY c.created_at DESC LIMIT 100
  `, [like, like, like, like]);
}

const kycBadge: Record<string,string> = { pending:'badge-amber', verified:'badge-green', rejected:'badge-red' };
const kycLabel: Record<string,string> = { pending:'Sugaya', verified:'Xaqiijisan', rejected:'Diidmo' };

export default async function CustomersPage({ searchParams }: { searchParams: { q?: string } }) {
  const customers = await getCustomers(searchParams.q || '').catch(() => []);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Macaamiisha</h1>
          <p className="page-subtitle">{customers.length} macmiil oo la helay</p>
        </div>
        <Link href="/customers/new" className="btn-primary">
          <Plus className="w-4 h-4" /> Macmiil Cusub
        </Link>
      </div>

      {/* Search */}
      <form className="card py-3 px-4 flex items-center gap-3">
        <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
        <input name="q" defaultValue={searchParams.q} type="text"
          placeholder="Raadi magac, lambarka macmiilka, telefoon..."
          className="flex-1 text-sm outline-none bg-transparent text-slate-700 placeholder:text-slate-400" />
        <button type="submit" className="btn-primary py-1.5 px-3 text-xs">Raadi</button>
      </form>

      {/* Table */}
      <div className="section-card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="table-header">Macmiilka</th>
                <th className="table-header">Telefoon</th>
                <th className="table-header">Nooc</th>
                <th className="table-header">Laanta</th>
                <th className="table-header">KYC</th>
                <th className="table-header text-right">Kayd</th>
                <th className="table-header text-center">Loans</th>
                <th className="table-header" />
              </tr>
            </thead>
            <tbody>
              {customers.length === 0 && (
                <tr><td colSpan={8} className="py-16 text-center">
                  <div className="empty-state">
                    <div className="empty-state-icon"><Users className="w-6 h-6 text-slate-400" /></div>
                    <p className="text-sm font-medium text-slate-600">Macaamiil ma jiraan</p>
                  </div>
                </td></tr>
              )}
              {customers.map((c: any) => (
                <tr key={c.customer_id} className="table-row">
                  <td className="table-cell">
                    <div className="flex items-center gap-3">
                      <div className="avatar w-8 h-8 text-xs flex-shrink-0">
                        {c.first_name[0]}{c.last_name[0]}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-800">{c.first_name} {c.last_name}</p>
                        <p className="text-[10px] text-slate-400 font-mono">{c.customer_no}</p>
                      </div>
                    </div>
                  </td>
                  <td className="table-cell text-slate-500">{c.phone}</td>
                  <td className="table-cell">
                    <span className="badge-gray uppercase text-[10px]">{c.customer_type}</span>
                  </td>
                  <td className="table-cell text-slate-500 text-xs">{c.branch_name || '—'}</td>
                  <td className="table-cell">
                    <span className={kycBadge[c.kyc_status] || 'badge-gray'}>{kycLabel[c.kyc_status] || c.kyc_status}</span>
                  </td>
                  <td className="table-cell text-right font-semibold text-slate-800">${Number(c.savings_balance).toLocaleString()}</td>
                  <td className="table-cell text-center">
                    <span className={c.active_loans > 0 ? 'badge-blue' : 'badge-gray'}>{c.active_loans}</span>
                  </td>
                  <td className="table-cell">
                    <Link href={`/customers/${c.customer_id}`}
                      className="btn-ghost text-xs text-primary-600 hover:text-primary-700 py-1 px-2">
                      Xog →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
