'use client';
import { useState, useEffect } from 'react';
import { Shield, Plus, X, Save } from 'lucide-react';

const roleColors: Record<string, string> = {
  'Administrator':      'badge-red',
  'Branch Manager':     'badge-amber',
  'Credit Officer':     'badge-blue',
  'Teller':             'badge-gray',
  'Accountant':         'badge-blue',
  'Auditor':            'badge-gray',
  'Compliance Officer': 'badge-gray',
};

function formatDate(d: string) {
  if (!d) return 'Hore';
  return new Date(d).toLocaleDateString('en-GB');
}

const initialForm = { full_name: '', username: '', email: '', password: 'Admin@1234', role_id: '3', branch_id: '1' };

export default function UsersPage() {
  const [users,     setUsers]     = useState<any[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form,      setForm]      = useState(initialForm);
  const [saving,    setSaving]    = useState(false);
  const [error,     setError]     = useState('');

  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const load = async () => {
    setLoading(true);
    try {
      const res  = await fetch('/api/users');
      const data = await res.json();
      setUsers(data.data || []);
    } catch (_) {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, role_id: parseInt(form.role_id), branch_id: parseInt(form.branch_id) }),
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
          <h1 className="text-xl font-semibold text-gray-900">Maamulidda Isticmaalayaasha</h1>
          <p className="text-sm text-gray-500">{users.length} isticmaaleen</p>
        </div>
        <button onClick={() => { setShowModal(true); setError(''); }} className="btn-primary">
          <Plus className="w-4 h-4" /> Isticmaalee Cusub
        </button>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="table-header">Magaca</th>
                <th className="table-header">Username</th>
                <th className="table-header">Email</th>
                <th className="table-header">Doorka</th>
                <th className="table-header">Laanta</th>
                <th className="table-header">Gelitaankii Dambe</th>
                <th className="table-header">Xaalad</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading && <tr><td colSpan={7} className="table-cell text-center py-8 text-gray-400">Xog la soo dejinayaa...</td></tr>}
              {!loading && users.map((u: any) => (
                <tr key={u.user_id} className="hover:bg-gray-50">
                  <td className="table-cell">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-primary-50 flex items-center justify-center text-xs font-semibold text-primary-700 flex-shrink-0">
                        {u.full_name?.split(' ').map((n: string) => n[0]).join('').slice(0,2)}
                      </div>
                      <span className="font-medium">{u.full_name}</span>
                    </div>
                  </td>
                  <td className="table-cell font-mono text-xs text-gray-600">{u.username}</td>
                  <td className="table-cell text-xs text-gray-500">{u.email}</td>
                  <td className="table-cell"><span className={roleColors[u.role_name] || 'badge-gray'}>{u.role_name}</span></td>
                  <td className="table-cell text-xs text-gray-500">{u.branch_name || 'Dhammaan'}</td>
                  <td className="table-cell text-xs text-gray-400">{formatDate(u.last_login)}</td>
                  <td className="table-cell">
                    <span className={u.status === 'active' ? 'badge-green' : 'badge-red'}>
                      {u.status === 'active' ? 'Firfircoon' : 'Xidhan'}
                    </span>
                  </td>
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
              <h2 className="text-base font-semibold">Isticmaalee Cusub</h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 hover:bg-gray-100 rounded-lg">
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-3">
              {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">{error}</div>}
              <div>
                <label className="label">Magaca Buuxa *</label>
                <input required className="input" value={form.full_name}
                  placeholder="Faadumo Cali" onChange={e => set('full_name', e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Username *</label>
                  <input required className="input" value={form.username}
                    placeholder="faadumo.co" onChange={e => set('username', e.target.value)} />
                </div>
                <div>
                  <label className="label">Email *</label>
                  <input required type="email" className="input" value={form.email}
                    placeholder="f@mfi.so" onChange={e => set('email', e.target.value)} />
                </div>
                <div>
                  <label className="label">Password</label>
                  <input required className="input" value={form.password}
                    onChange={e => set('password', e.target.value)} />
                </div>
                <div>
                  <label className="label">Doorka *</label>
                  <select required className="input" value={form.role_id} onChange={e => set('role_id', e.target.value)}>
                    <option value="1">Administrator</option>
                    <option value="2">Branch Manager</option>
                    <option value="3">Credit Officer</option>
                    <option value="4">Teller</option>
                    <option value="5">Accountant</option>
                    <option value="6">Auditor</option>
                    <option value="7">Compliance Officer</option>
                  </select>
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
