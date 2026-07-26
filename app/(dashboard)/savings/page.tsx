'use client';
import { useState, useEffect } from 'react';
import { PiggyBank, Plus, X, Save } from 'lucide-react';
import Link from 'next/link';

function formatCurrency(n: number) {
  return '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2 });
}
function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-GB');
}

const initialForm = { customer_id: '', account_type_id: '1', initial_deposit: '' };

export default function SavingsPage() {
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
        fetch('/api/savings').then(r => r.json()),
        fetch('/api/customers?limit=200').then(r => r.json()),
      ]);
      setAccounts(r1.data || []);
      setCustomers(r2.data || []);
    } catch (_) {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const total = accounts.reduce((a: number, acc: any) => a + Number(acc.balance || 0), 0);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      const res = await fetch('/api/savings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_id:      parseInt(form.customer_id),
          account_type_id:  parseInt(form.account_type_id),
          initial_deposit:  form.initial_deposit ? parseFloat(form.initial_deposit) : 0,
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
          <h1 className="text-xl font-semibold text-gray-900">Kaydka Macaamiisha</h1>
          <p className="text-sm text-gray-500">{accounts.length} akoono — Wadarta: {formatCurrency(total)}</p>
        </div>
        <button onClick={() => { setShowModal(true); setError(''); }} className="btn-primary">
          <Plus className="w-4 h-4" /> Akoonta Cusub
        </button>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="table-header">Account No</th>
                <th className="table-header">Macmiil</th>
                <th className="table-header">Nooca</th>
                <th className="table-header">Laanta</th>
                <th className="table-header">La Furay</th>
                <th className="table-header">Xaalad</th>
                <th className="table-header text-right">Joogitaanka</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading && <tr><td colSpan={7} className="table-cell text-center py-8 text-gray-400">Xog la soo dejinayaa...</td></tr>}
              {!loading && accounts.length === 0 && (
                <tr><td colSpan={7} className="table-cell text-center py-10 text-gray-400">
                  <PiggyBank className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  <p>Akoono ma jiraan</p>
                </td></tr>
              )}
              {accounts.map((a: any) => (
                <tr key={a.account_id} className="hover:bg-gray-50">
                  <td className="table-cell font-mono text-xs font-medium">{a.account_no}</td>
                  <td className="table-cell">
                    <p className="font-medium">{a.customer_name}</p>
                    <p className="text-xs text-gray-400">{a.phone}</p>
                  </td>
                  <td className="table-cell text-xs text-gray-500">{a.account_name}</td>
                  <td className="table-cell text-xs text-gray-500">{a.branch_name || '—'}</td>
                  <td className="table-cell text-xs text-gray-500">{formatDate(a.opened_date)}</td>
                  <td className="table-cell">
                    <span className={a.status === 'active' ? 'badge-green' : 'badge-gray'}>
                      {a.status === 'active' ? 'Firfircoon' : a.status}
                    </span>
                  </td>
                  <td className="table-cell text-right font-semibold text-primary-700">{formatCurrency(a.balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
             onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md"
               onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="text-base font-semibold">Akoonta Kaydka Cusub</h2>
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
                    <option key={c.customer_id} value={c.customer_id}>
                      {c.first_name} {c.last_name} — {c.phone}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Nooca Akoonka</label>
                <select className="input" value={form.account_type_id} onChange={e => set('account_type_id', e.target.value)}>
                  <option value="1">Kayd Caadi</option>
                  <option value="2">Kayd Gaar ah</option>
                  <option value="3">Kayd Xiddigta</option>
                </select>
              </div>
              <div>
                <label className="label">Kaydka Bilowga ($)</label>
                <input type="number" step="0.01" className="input" value={form.initial_deposit}
                  placeholder="0.00" onChange={e => set('initial_deposit', e.target.value)} />
              </div>
              <div className="flex gap-3 pt-2 border-t border-gray-100">
                <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
                  <Save className="w-4 h-4" />
                  {saving ? 'La furayaa...' : 'Fur Akoonta'}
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
