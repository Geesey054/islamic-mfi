'use client';
import { useState, useEffect } from 'react';
import { BookOpen, Plus, X, Save } from 'lucide-react';

function formatCurrency(n: number) {
  return '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2 });
}
function formatDate(d: string) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-GB');
}

const typeColors: Record<string, string> = {
  asset:     'badge-blue',
  liability: 'badge-amber',
  equity:    'badge-green',
  income:    'badge-green',
  expense:   'badge-red',
};
const typeLabels: Record<string, string> = {
  asset: 'Hantida', liability: 'Deynta', equity: 'Leeyaanshaha',
  income: 'Dakhliga', expense: 'Kharashka',
};

export default function AccountingPage() {
  const [accounts,  setAccounts]  = useState<any[]>([]);
  const [journals,  setJournals]  = useState<any[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [lines,     setLines]     = useState([
    { gl_account_id: '', debit: '', credit: '', narration: '' },
    { gl_account_id: '', debit: '', credit: '', narration: '' },
  ]);
  const [jDesc,   setJDesc]   = useState('');
  const [jDate,   setJDate]   = useState(new Date().toISOString().split('T')[0]);
  const [saving,  setSaving]  = useState(false);
  const [error,   setError]   = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [r1, r2] = await Promise.all([
        fetch('/api/accounting/gl?type=accounts').then(r => r.json()),
        fetch('/api/accounting/gl').then(r => r.json()),
      ]);
      setAccounts(r1.data || []);
      setJournals(r2.data || []);
    } catch (_) {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const totals = {
    assets:      accounts.filter(a => a.account_type === 'asset').reduce((s, a) => s + Number(a.balance), 0),
    liabilities: accounts.filter(a => a.account_type === 'liability').reduce((s, a) => s + Number(a.balance), 0),
    equity:      accounts.filter(a => a.account_type === 'equity').reduce((s, a) => s + Number(a.balance), 0),
    income:      accounts.filter(a => a.account_type === 'income').reduce((s, a) => s + Number(a.balance), 0),
    expenses:    accounts.filter(a => a.account_type === 'expense').reduce((s, a) => s + Number(a.balance), 0),
  };
  const netIncome = totals.income - totals.expenses;

  const updateLine = (i: number, k: string, v: string) => {
    setLines(prev => prev.map((l, idx) => idx === i ? { ...l, [k]: v } : l));
  };
  const addLine    = () => setLines(prev => [...prev, { gl_account_id: '', debit: '', credit: '', narration: '' }]);
  const removeLine = (i: number) => setLines(prev => prev.filter((_, idx) => idx !== i));

  const totalDebit  = lines.reduce((s, l) => s + (parseFloat(l.debit)  || 0), 0);
  const totalCredit = lines.reduce((s, l) => s + (parseFloat(l.credit) || 0), 0);
  const balanced    = Math.abs(totalDebit - totalCredit) < 0.01;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!balanced) { setError('Debit iyo Credit waa iswaafajin!'); return; }
    setSaving(true); setError('');
    try {
      const res = await fetch('/api/accounting/gl', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description:  jDesc,
          journal_date: jDate,
          lines: lines.map(l => ({
            gl_account_id: parseInt(l.gl_account_id),
            debit:  parseFloat(l.debit)  || 0,
            credit: parseFloat(l.credit) || 0,
            narration: l.narration,
          })).filter(l => l.gl_account_id),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Khalad');
      setShowModal(false);
      setLines([{ gl_account_id: '', debit: '', credit: '', narration: '' }, { gl_account_id: '', debit: '', credit: '', narration: '' }]);
      setJDesc('');
      load();
    } catch (err: any) { setError(err.message); }
    finally { setSaving(false); }
  };

  const summaryCards = [
    { label: 'Wadarta Hantida',   value: formatCurrency(totals.assets),      color: 'text-blue-600' },
    { label: 'Wadarta Deynta',    value: formatCurrency(totals.liabilities),  color: 'text-amber-600' },
    { label: 'Leeyaanshaha',      value: formatCurrency(totals.equity),       color: 'text-green-600' },
    { label: 'Dakhliga',          value: formatCurrency(totals.income),       color: 'text-primary-600' },
    { label: 'Kharashka',         value: formatCurrency(totals.expenses),     color: 'text-red-600' },
    { label: 'Faa\'iidada Saafi', value: formatCurrency(netIncome),           color: netIncome >= 0 ? 'text-primary-600' : 'text-red-600' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Xisaabaadka Guud (GL)</h1>
          <p className="text-sm text-gray-500">Chart of Accounts iyo Jariidadaha</p>
        </div>
        <button onClick={() => { setShowModal(true); setError(''); }} className="btn-primary">
          <Plus className="w-4 h-4" /> Jariidad Cusub
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {summaryCards.map(c => (
          <div key={c.label} className="stat-card">
            <p className={`text-lg font-bold ${c.color}`}>{c.value}</p>
            <p className="text-xs text-gray-500 mt-1">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart of Accounts */}
        <div className="card p-0 overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-100">
            <BookOpen className="w-4 h-4 text-primary-600" />
            <h2 className="text-sm font-semibold text-gray-900">Chart of Accounts</h2>
          </div>
          <div className="overflow-x-auto max-h-96 overflow-y-auto">
            {loading ? <p className="text-center py-8 text-gray-400 text-sm">Xog la soo dejinayaa...</p> : (
              <table className="w-full">
                <thead className="bg-gray-50 sticky top-0">
                  <tr>
                    <th className="table-header">Code</th>
                    <th className="table-header">Magaca</th>
                    <th className="table-header">Nooc</th>
                    <th className="table-header text-right">Joogitaan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {accounts.map((a: any) => (
                    <tr key={a.gl_account_id} className="hover:bg-gray-50">
                      <td className="table-cell font-mono text-xs text-gray-500">{a.account_code}</td>
                      <td className="table-cell text-sm">{a.account_name}</td>
                      <td className="table-cell">
                        <span className={typeColors[a.account_type] || 'badge-gray'}>
                          {typeLabels[a.account_type] || a.account_type}
                        </span>
                      </td>
                      <td className="table-cell text-right text-sm font-medium">{formatCurrency(a.balance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Recent Journals */}
        <div className="card p-0 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-900">Jariidadaha Dambe</h2>
          </div>
          <div className="overflow-x-auto max-h-96 overflow-y-auto">
            {loading ? <p className="text-center py-8 text-gray-400 text-sm">Xog la soo dejinayaa...</p> : (
              <table className="w-full">
                <thead className="bg-gray-50 sticky top-0">
                  <tr>
                    <th className="table-header">Ref</th>
                    <th className="table-header">Taariikhda</th>
                    <th className="table-header">Faahfaahin</th>
                    <th className="table-header text-right">Debit</th>
                    <th className="table-header">Xaalad</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {journals.length === 0 && <tr><td colSpan={5} className="table-cell text-center text-gray-400 py-6">Jariidado ma jiraan</td></tr>}
                  {journals.map((j: any) => (
                    <tr key={j.journal_id} className="hover:bg-gray-50">
                      <td className="table-cell font-mono text-xs">{j.reference_no}</td>
                      <td className="table-cell text-xs">{formatDate(j.journal_date)}</td>
                      <td className="table-cell text-xs text-gray-500 max-w-xs truncate">{j.description || '—'}</td>
                      <td className="table-cell text-right text-xs">{formatCurrency(j.total_debit || 0)}</td>
                      <td className="table-cell">
                        <span className={j.status === 'posted' ? 'badge-green' : j.status === 'reversed' ? 'badge-red' : 'badge-amber'}>
                          {j.status === 'posted' ? 'Dhejisan' : j.status === 'reversed' ? 'La beddelay' : 'Muswaada'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Journal Entry Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
             onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
               onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="text-base font-semibold">Jariidad Cusub</h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 hover:bg-gray-100 rounded-lg">
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-4">
              {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">{error}</div>}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Taariikhda</label>
                  <input type="date" className="input" value={jDate} onChange={e => setJDate(e.target.value)} />
                </div>
                <div>
                  <label className="label">Faahfaahinta</label>
                  <input className="input" value={jDesc} onChange={e => setJDesc(e.target.value)} placeholder="Sharax..." />
                </div>
              </div>

              {/* Lines */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="label mb-0">Sadarrada Jariidadda</label>
                  <button type="button" onClick={addLine} className="text-xs text-primary-600 hover:underline">+ Sadar Ku Dar</button>
                </div>
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Akoonka</th>
                        <th className="px-3 py-2 text-right text-xs font-medium text-gray-500">Debit</th>
                        <th className="px-3 py-2 text-right text-xs font-medium text-gray-500">Credit</th>
                        <th className="px-3 py-2"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {lines.map((line, i) => (
                        <tr key={i}>
                          <td className="px-2 py-1.5">
                            <select className="input py-1 text-xs" value={line.gl_account_id}
                              onChange={e => updateLine(i, 'gl_account_id', e.target.value)}>
                              <option value="">— Dooro —</option>
                              {accounts.map((a: any) => (
                                <option key={a.gl_account_id} value={a.gl_account_id}>
                                  {a.account_code} — {a.account_name}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-2 py-1.5">
                            <input type="number" step="0.01" placeholder="0.00" className="input py-1 text-xs text-right"
                              value={line.debit} onChange={e => updateLine(i, 'debit', e.target.value)} />
                          </td>
                          <td className="px-2 py-1.5">
                            <input type="number" step="0.01" placeholder="0.00" className="input py-1 text-xs text-right"
                              value={line.credit} onChange={e => updateLine(i, 'credit', e.target.value)} />
                          </td>
                          <td className="px-2 py-1.5">
                            {lines.length > 2 && (
                              <button type="button" onClick={() => removeLine(i)}
                                className="text-red-400 hover:text-red-600 text-xs">✕</button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-gray-50 border-t border-gray-200">
                      <tr>
                        <td className="px-3 py-2 text-xs font-semibold text-gray-700">Wadarta</td>
                        <td className="px-3 py-2 text-xs font-bold text-right">{formatCurrency(totalDebit)}</td>
                        <td className="px-3 py-2 text-xs font-bold text-right">{formatCurrency(totalCredit)}</td>
                        <td></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
                {!balanced && totalDebit > 0 && (
                  <p className="text-xs text-red-600 mt-1">⚠️ Debit iyo Credit waa iswaafajin — faraq: {formatCurrency(Math.abs(totalDebit - totalCredit))}</p>
                )}
                {balanced && totalDebit > 0 && (
                  <p className="text-xs text-green-600 mt-1">✅ Jariidaddu waa la xidnay</p>
                )}
              </div>

              <div className="flex gap-3 pt-2 border-t border-gray-100">
                <button type="submit" disabled={saving || !balanced} className="btn-primary flex-1 justify-center">
                  <Save className="w-4 h-4" />
                  {saving ? 'La kaydaynayaa...' : 'Post Jariidadda'}
                </button>
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Jooji</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
