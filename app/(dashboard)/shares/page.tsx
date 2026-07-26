'use client';
import { useState, useEffect } from 'react';
import { Star, Plus, X, Save } from 'lucide-react';

function formatCurrency(n: number) {
  return '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2 });
}

const initialForm = { customer_id: '', shares: '', price_per_share: '1' };

export default function SharesPage() {
  const [accounts,  setAccounts]  = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form,      setForm]      = useState(initialForm);
  const [saving,    setSaving]    = useState(false);
  const [error,     setError]     = useState('');

  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const load = async () => {
    setLoading(true);
    try {
      const [r1, r2] = await Promise.all([
        fetch('/api/shares').then(r => r.json()),
        fetch('/api/customers?limit=200').then(r => r.json()),
      ]);
      setAccounts(r1.data || []);
      setCustomers(r2.data || []);
    } catch (_) {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const totals = {
    shareholders: accounts.length,
    shares:       accounts.reduce((a, s) => a + Number(s.total_shares || 0), 0),
    value:        accounts.reduce((a, s) => a + Number(s.total_value  || 0), 0),
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      const res = await fetch('/api/shares', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_id:    parseInt(form.customer_id),
          shares:         parseInt(form.shares),
          price_per_share:parseFloat(form.price_per_share),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Khalad');
      setShowModal(false); setForm(initialForm); load();
    } catch (err: any) { setError(err.message); }
    finally { setSaving(false); }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Saamiyada (Shares)</h1>
          <p className="text-sm text-gray-500">Maamulidda leeyaanshaha hay'adda</p>
        </div>
        <button onClick={() => { setShowModal(true); setError(''); }} className="btn-primary">
          <Plus className="w-4 h-4" /> Iibso Saami
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <div className="stat-card">
          <Star className="w-5 h-5 text-amber-500 mb-2" />
          <p className="text-2xl font-bold text-gray-900">{totals.shareholders}</p>
          <p className="text-xs text-gray-500">Shareholders</p>
        </div>
        <div className="stat-card">
          <p className="text-2xl font-bold text-gray-900">{totals.shares.toLocaleString()}</p>
          <p className="text-xs text-gray-500">Wadarta Saamiyada</p>
        </div>
        <div className="stat-card">
          <p className="text-2xl font-bold text-primary-600">{formatCurrency(totals.value)}</p>
          <p className="text-xs text-gray-500">Qiimaha Wadarta</p>
        </div>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="table-header">Shareholder</th>
                <th className="table-header">Nooca</th>
                <th className="table-header text-right">Saamiyada</th>
                <th className="table-header text-right">Qiimaha</th>
                <th className="table-header">Taariikhda</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading && <tr><td colSpan={5} className="table-cell text-center py-8 text-gray-400">Xog la soo dejinayaa...</td></tr>}
              {!loading && accounts.length === 0 && (
                <tr><td colSpan={5} className="table-cell text-center py-10 text-gray-400">
                  <Star className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  <p>Shareholders ma jiraan</p>
                </td></tr>
              )}
              {accounts.map((a: any) => (
                <tr key={a.share_account_id} className="hover:bg-gray-50">
                  <td className="table-cell">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-amber-50 flex items-center justify-center text-xs font-semibold text-amber-700">
                        {a.customer_name?.split(' ').map((n: string) => n[0]).join('').slice(0,2)}
                      </div>
                      <span className="font-medium text-gray-900">{a.customer_name}</span>
                    </div>
                  </td>
                  <td className="table-cell text-xs text-gray-500">{a.share_product_name}</td>
                  <td className="table-cell text-right font-semibold">{Number(a.total_shares).toLocaleString()}</td>
                  <td className="table-cell text-right font-semibold text-primary-700">{formatCurrency(a.total_value)}</td>
                  <td className="table-cell text-xs text-gray-400">
                    {new Date(a.opened_date).toLocaleDateString('en-GB')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
             onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md"
               onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="text-base font-semibold">Saami Iibso</h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 hover:bg-gray-100 rounded-lg">
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-3">
              {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">{error}</div>}
              <div>
                <label className="label">Macmiilka *</label>
                <select required className="input" value={form.customer_id} onChange={e => set('customer_id', e.target.value)}>
                  <option value="">— Dooro Macmiilka —</option>
                  {customers.map((c: any) => (
                    <option key={c.customer_id} value={c.customer_id}>{c.first_name} {c.last_name} — {c.phone}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Tirada Saamiyada *</label>
                  <input required type="number" min="1" className="input" value={form.shares}
                    placeholder="10" onChange={e => set('shares', e.target.value)} />
                </div>
                <div>
                  <label className="label">Qiimaha Saami kasta ($)</label>
                  <input required type="number" step="0.01" min="0.01" className="input"
                    value={form.price_per_share} onChange={e => set('price_per_share', e.target.value)} />
                </div>
              </div>
              {form.shares && form.price_per_share && (
                <div className="bg-primary-50 rounded-lg p-3 text-sm">
                  <span className="text-primary-600">Wadarta:</span>
                  <span className="font-bold text-primary-700 ml-2">
                    {formatCurrency(parseInt(form.shares || '0') * parseFloat(form.price_per_share || '0'))}
                  </span>
                </div>
              )}
              <div className="flex gap-3 pt-2 border-t border-gray-100">
                <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
                  <Save className="w-4 h-4" />
                  {saving ? 'La kaydaynayaa...' : 'Xaqiiji Iibsiga'}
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
