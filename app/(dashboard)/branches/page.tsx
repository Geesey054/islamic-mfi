'use client';
import { useState, useEffect } from 'react';
import { Building2, Plus, X, Save } from 'lucide-react';

function formatCurrency(n: number) {
  return '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2 });
}

const initialForm = { branch_name: '', address: '', city: '', phone: '', email: '' };

export default function BranchesPage() {
  const [branches,  setBranches]  = useState<any[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form,      setForm]      = useState(initialForm);
  const [saving,    setSaving]    = useState(false);
  const [error,     setError]     = useState('');

  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const load = async () => {
    setLoading(true);
    try {
      const res  = await fetch('/api/branches');
      const data = await res.json();
      setBranches(data.data || []);
    } catch (_) {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const res = await fetch('/api/branches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Khalad ayaa dhacay');
      setShowModal(false);
      setForm(initialForm);
      load();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Laamaha</h1>
          <p className="text-sm text-gray-500">{branches.length} laanta</p>
        </div>
        <button onClick={() => { setShowModal(true); setError(''); }} className="btn-primary">
          <Plus className="w-4 h-4" /> Laanta Cusub
        </button>
      </div>

      {loading ? (
        <div className="card text-center py-12 text-gray-400">Xog la soo dejinayaa...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {branches.map((b: any) => (
            <div key={b.branch_id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{b.branch_name}</h3>
                    <p className="text-xs text-gray-500 font-mono">{b.branch_code}</p>
                  </div>
                </div>
                <span className={b.status === 'active' ? 'badge-green' : 'badge-gray'}>
                  {b.status === 'active' ? 'Firfircoon' : 'Xidhan'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">Macaamiisha</p>
                  <p className="text-lg font-bold text-gray-900">{b.customer_count || 0}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">Heshiisyada</p>
                  <p className="text-lg font-bold text-gray-900">{b.active_contracts || 0}</p>
                </div>
                <div className="bg-primary-50 rounded-lg p-3">
                  <p className="text-xs text-primary-600">Portfolio</p>
                  <p className="text-sm font-bold text-primary-700">{formatCurrency(b.portfolio || 0)}</p>
                </div>
                <div className="bg-blue-50 rounded-lg p-3">
                  <p className="text-xs text-blue-600">Kaydka</p>
                  <p className="text-sm font-bold text-blue-700">{formatCurrency(b.savings || 0)}</p>
                </div>
              </div>

              <div className="text-xs text-gray-500 space-y-1">
                {b.address && <p>📍 {b.address}{b.city ? `, ${b.city}` : ''}</p>}
                {b.phone   && <p>📞 {b.phone}</p>}
                {b.email   && <p>✉️ {b.email}</p>}
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
             onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md"
               onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="text-base font-semibold">Laanta Cusub Ku Dar</h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 hover:bg-gray-100 rounded-lg">
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-3">
              {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">{error}</div>}
              <div>
                <label className="label">Magaca Laanta *</label>
                <input required className="input" value={form.branch_name}
                  placeholder="Laanta Hodan" onChange={e => set('branch_name', e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Magaalada</label>
                  <input className="input" value={form.city}
                    placeholder="Muqdisho" onChange={e => set('city', e.target.value)} />
                </div>
                <div>
                  <label className="label">Cinwaanka</label>
                  <input className="input" value={form.address}
                    placeholder="Hodan District" onChange={e => set('address', e.target.value)} />
                </div>
                <div>
                  <label className="label">Telefoon</label>
                  <input className="input" value={form.phone}
                    placeholder="+252612..." onChange={e => set('phone', e.target.value)} />
                </div>
                <div>
                  <label className="label">Email</label>
                  <input type="email" className="input" value={form.email}
                    placeholder="branch@mfi.so" onChange={e => set('email', e.target.value)} />
                </div>
              </div>
              <div className="flex gap-3 pt-2 border-t border-gray-100">
                <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
                  <Save className="w-4 h-4" />
                  {saving ? 'La kaydaynayaa...' : 'Kaydso'}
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
