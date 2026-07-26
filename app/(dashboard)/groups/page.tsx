'use client';
import { useState, useEffect } from 'react';
import { Users, Plus, X, Save } from 'lucide-react';

const initialForm = { group_name: '', meeting_day: '', branch_id: '1' };

export default function GroupsPage() {
  const [groups,    setGroups]    = useState<any[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form,      setForm]      = useState(initialForm);
  const [saving,    setSaving]    = useState(false);
  const [error,     setError]     = useState('');

  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const load = async () => {
    setLoading(true);
    try {
      const res  = await fetch('/api/groups');
      const data = await res.json();
      setGroups(data.data || []);
    } catch (_) {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      const res = await fetch('/api/groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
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
          <h1 className="text-xl font-semibold text-gray-900">Kooxaha</h1>
          <p className="text-sm text-gray-500">{groups.length} koox</p>
        </div>
        <button onClick={() => { setShowModal(true); setError(''); }} className="btn-primary">
          <Plus className="w-4 h-4" /> Koox Cusub
        </button>
      </div>

      {loading ? (
        <div className="card text-center py-12 text-gray-400">Xog la soo dejinayaa...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {groups.length === 0 && (
            <div className="col-span-3 card text-center py-10 text-gray-400">
              <Users className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <p className="text-sm">Kooxo ma jiraan — Koox cusub ku dar</p>
            </div>
          )}
          {groups.map((g: any) => (
            <div key={g.group_id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
                    <Users className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{g.group_name}</p>
                    <p className="text-xs text-gray-500 font-mono">{g.group_code}</p>
                  </div>
                </div>
                <span className={g.status === 'active' ? 'badge-green' : 'badge-gray'}>
                  {g.status === 'active' ? 'Firfircoon' : g.status}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="bg-gray-50 rounded p-2 text-center">
                  <p className="text-lg font-bold text-gray-900">{g.member_count || 0}</p>
                  <p className="text-xs text-gray-500">Xubnood</p>
                </div>
                <div className="bg-gray-50 rounded p-2 text-center">
                  <p className="text-xs font-medium text-gray-700">{g.branch_name || '—'}</p>
                  <p className="text-xs text-gray-500">Laanta</p>
                </div>
              </div>
              {g.leader_name && <p className="text-xs text-gray-500 mt-2">Hogaamiyaha: <span className="font-medium">{g.leader_name}</span></p>}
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
              <h2 className="text-base font-semibold">Koox Cusub Ku Dar</h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 hover:bg-gray-100 rounded-lg">
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-3">
              {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">{error}</div>}
              <div>
                <label className="label">Magaca Kooxda *</label>
                <input required className="input" value={form.group_name}
                  placeholder="Kooxda Hodan" onChange={e => set('group_name', e.target.value)} />
              </div>
              <div>
                <label className="label">Maalinta Shirka</label>
                <select className="input" value={form.meeting_day} onChange={e => set('meeting_day', e.target.value)}>
                  <option value="">— Dooro —</option>
                  {['Isniin','Talaado','Arbaco','Khamiis','Jimce','Sabti','Axad'].map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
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
