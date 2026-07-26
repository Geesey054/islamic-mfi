'use client';
import { useState, useEffect } from 'react';
import { Smartphone, Plus, X, Save } from 'lucide-react';

function formatCurrency(n: number) {
  return '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2 });
}
function formatDate(d: string) { return d ? new Date(d).toLocaleDateString('en-GB') : '—'; }

const providerColors: Record<string, string> = {
  evc_plus: 'badge-red', zaad: 'badge-blue', edahab: 'badge-amber', other: 'badge-gray',
};
const providerLabels: Record<string, string> = {
  evc_plus: 'EVC Plus', zaad: 'Zaad', edahab: 'E-Dahab', other: 'Kale',
};

const initialForm = { customer_id: '', provider: 'evc_plus', phone_number: '' };

export default function MobileMoneyPage() {
  const [wallets,   setWallets]   = useState<any[]>([]);
  const [txns,      setTxns]      = useState<any[]>([]);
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
        fetch('/api/mobile-money').then(r => r.json()),
        fetch('/api/customers?limit=200').then(r => r.json()),
      ]);
      setWallets(r1.data?.wallets || []);
      setTxns(r1.data?.transactions || []);
      setCustomers(r2.data || []);
    } catch (_) {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const totalAmount = txns.filter(t => t.status === 'success').reduce((a, t) => a + Number(t.amount || 0), 0);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      const res = await fetch('/api/mobile-money', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, customer_id: parseInt(form.customer_id) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Khalad');
      setShowModal(false); setForm(initialForm); load();
    } catch (err: any) { setError(err.message); }
    finally { setSaving(false); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Mobile Money</h1>
          <p className="text-sm text-gray-500">EVC Plus, Zaad, E-Dahab</p>
        </div>
        <button onClick={() => { setShowModal(true); setError(''); }} className="btn-primary">
          <Plus className="w-4 h-4" /> Wallet Cusub
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="stat-card"><Smartphone className="w-5 h-5 text-primary-600 mb-2" />
          <p className="text-2xl font-bold text-gray-900">{wallets.length}</p>
          <p className="text-xs text-gray-500">Wallets</p>
        </div>
        <div className="stat-card">
          <p className="text-2xl font-bold text-primary-600">{formatCurrency(totalAmount)}</p>
          <p className="text-xs text-gray-500">Lacagta (Success)</p>
        </div>
        <div className="stat-card">
          <p className="text-2xl font-bold text-gray-700">{txns.length}</p>
          <p className="text-xs text-gray-500">Cashuuraha Wadarta</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-0 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100"><h2 className="text-sm font-semibold text-gray-900">Wallets</h2></div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50"><tr>
                <th className="table-header">Macmiil</th>
                <th className="table-header">Provider</th>
                <th className="table-header">Telefoon</th>
                <th className="table-header">Xaalad</th>
              </tr></thead>
              <tbody className="divide-y divide-gray-100">
                {loading && <tr><td colSpan={4} className="table-cell text-center py-6 text-gray-400">Xog la soo dejinayaa...</td></tr>}
                {!loading && wallets.length === 0 && <tr><td colSpan={4} className="table-cell text-center py-6 text-gray-400">Wallets ma jiraan</td></tr>}
                {wallets.map((w: any) => (
                  <tr key={w.wallet_id} className="hover:bg-gray-50">
                    <td className="table-cell font-medium">{w.customer_name}</td>
                    <td className="table-cell"><span className={providerColors[w.provider] || 'badge-gray'}>{providerLabels[w.provider] || w.provider}</span></td>
                    <td className="table-cell text-xs text-gray-500">{w.phone_number}</td>
                    <td className="table-cell"><span className={w.status === 'active' ? 'badge-green' : 'badge-gray'}>{w.status === 'active' ? 'Firfircoon' : 'Xidhan'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card p-0 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100"><h2 className="text-sm font-semibold text-gray-900">Cashuuraha Dambe</h2></div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50"><tr>
                <th className="table-header">Macmiil</th>
                <th className="table-header">Nooca</th>
                <th className="table-header text-right">Xad</th>
                <th className="table-header">Xaalad</th>
              </tr></thead>
              <tbody className="divide-y divide-gray-100">
                {loading && <tr><td colSpan={4} className="table-cell text-center py-6 text-gray-400">Xog la soo dejinayaa...</td></tr>}
                {!loading && txns.length === 0 && <tr><td colSpan={4} className="table-cell text-center py-6 text-gray-400">Cashuuraha ma jiraan</td></tr>}
                {txns.map((t: any) => (
                  <tr key={t.transaction_id} className="hover:bg-gray-50">
                    <td className="table-cell"><p className="text-sm font-medium">{t.customer_name}</p><p className="text-xs text-gray-400">{formatDate(t.transaction_date)}</p></td>
                    <td className="table-cell"><span className="badge-blue capitalize">{t.txn_type}</span></td>
                    <td className="table-cell text-right font-semibold">{formatCurrency(t.amount)}</td>
                    <td className="table-cell"><span className={t.status === 'success' ? 'badge-green' : t.status === 'failed' ? 'badge-red' : 'badge-amber'}>{t.status === 'success' ? 'La dhamaystay' : t.status === 'failed' ? 'Ku guuldareystay' : 'Sugaya'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="text-base font-semibold">Wallet Cusub</h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 hover:bg-gray-100 rounded-lg"><X className="w-4 h-4 text-gray-500" /></button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-3">
              {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">{error}</div>}
              <div>
                <label className="label">Macmiilka *</label>
                <select required className="input" value={form.customer_id} onChange={e => set('customer_id', e.target.value)}>
                  <option value="">— Dooro Macmiilka —</option>
                  {customers.map((c: any) => <option key={c.customer_id} value={c.customer_id}>{c.first_name} {c.last_name} — {c.phone}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Provider *</label>
                  <select className="input" value={form.provider} onChange={e => set('provider', e.target.value)}>
                    <option value="evc_plus">EVC Plus</option>
                    <option value="zaad">Zaad</option>
                    <option value="edahab">E-Dahab</option>
                    <option value="other">Kale</option>
                  </select>
                </div>
                <div>
                  <label className="label">Lambarka Telefoonka *</label>
                  <input required className="input" value={form.phone_number} placeholder="+252611..." onChange={e => set('phone_number', e.target.value)} />
                </div>
              </div>
              <div className="flex gap-3 pt-2 border-t border-gray-100">
                <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
                  <Save className="w-4 h-4" />{saving ? 'La kaydaynayaa...' : 'Kaydso Wallet'}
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
