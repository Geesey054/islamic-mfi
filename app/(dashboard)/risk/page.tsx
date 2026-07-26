'use client';
import { useState, useEffect } from 'react';
import { AlertTriangle, Shield, Plus, X, Save } from 'lucide-react';

function formatDate(d: string) { return d ? new Date(d).toLocaleDateString('en-GB') : '—'; }

const severityConfig: Record<string, { badge: string; label: string }> = {
  low:      { badge: 'badge-green', label: 'Hooseeya' },
  medium:   { badge: 'badge-amber', label: 'Dhexdhexaad' },
  high:     { badge: 'badge-red',   label: 'Sarreeya' },
  critical: { badge: 'badge-red',   label: 'Khatar Weyn' },
};
const statusConfig: Record<string, { badge: string; label: string }> = {
  open:       { badge: 'badge-red',   label: 'Furan' },
  mitigated:  { badge: 'badge-amber', label: 'La Xaliyay Qayb' },
  accepted:   { badge: 'badge-blue',  label: 'La Aqbalay' },
  closed:     { badge: 'badge-gray',  label: 'Xidhan' },
  investigating: { badge: 'badge-amber', label: 'La Baadhinayaa' },
  resolved:   { badge: 'badge-green', label: 'La Xaliyay' },
};

const initialEvent = { title: '', category_id: '1', severity: 'medium', description: '' };

export default function RiskPage() {
  const [assessments, setAssessments] = useState<any[]>([]);
  const [events,      setEvents]      = useState<any[]>([]);
  const [loading,     setLoading]     = useState(true);
  const [showModal,   setShowModal]   = useState(false);
  const [form,        setForm]        = useState(initialEvent);
  const [saving,      setSaving]      = useState(false);
  const [error,       setError]       = useState('');

  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const load = async () => {
    setLoading(true);
    try {
      const res  = await fetch('/api/risk');
      const data = await res.json();
      setAssessments(data.data?.assessments || []);
      setEvents(data.data?.events || []);
    } catch (_) {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openRisks = assessments.filter(r => r.status === 'open').length;
  const mitigated = assessments.filter(r => r.status === 'mitigated').length;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      const res = await fetch('/api/risk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, category_id: parseInt(form.category_id) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Khalad');
      setShowModal(false); setForm(initialEvent); load();
    } catch (err: any) { setError(err.message); }
    finally { setSaving(false); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Maamulidda Khataraha</h1>
          <p className="text-sm text-gray-500">Aqoonsiga iyo la-socodsiinta khataraha</p>
        </div>
        <button onClick={() => { setShowModal(true); setError(''); }} className="btn-primary">
          <Plus className="w-4 h-4" /> Dhacdada Ku Diiwaangeli
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="stat-card border-red-200">
          <AlertTriangle className="w-5 h-5 text-red-500 mb-2" />
          <p className="text-2xl font-bold text-red-600">{openRisks}</p>
          <p className="text-xs text-gray-500">Khataraha Furan</p>
        </div>
        <div className="stat-card border-amber-200">
          <Shield className="w-5 h-5 text-amber-500 mb-2" />
          <p className="text-2xl font-bold text-amber-600">{mitigated}</p>
          <p className="text-xs text-gray-500">La Xaliyay</p>
        </div>
        <div className="stat-card">
          <p className="text-2xl font-bold text-gray-700">{events.length}</p>
          <p className="text-xs text-gray-500">Dhacdooyinka</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk Register */}
        <div className="card p-0 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-900">Diiwaanka Khataraha</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="table-header">Khatar</th>
                  <th className="table-header">Nooca</th>
                  <th className="table-header text-center">Score</th>
                  <th className="table-header">Xaalad</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading && <tr><td colSpan={4} className="table-cell text-center py-6 text-gray-400">Xog la soo dejinayaa...</td></tr>}
                {!loading && assessments.length === 0 && <tr><td colSpan={4} className="table-cell text-center py-6 text-gray-400">Khataro ma jiraan</td></tr>}
                {assessments.map((r: any) => {
                  const s = statusConfig[r.status] || { badge: 'badge-gray', label: r.status };
                  return (
                    <tr key={r.assessment_id} className="hover:bg-gray-50">
                      <td className="table-cell">
                        <p className="text-sm font-medium">{r.risk_name}</p>
                        <p className="text-xs text-gray-400">{r.category_name}</p>
                      </td>
                      <td className="table-cell text-xs text-gray-500 capitalize">{r.likelihood}</td>
                      <td className="table-cell text-center font-bold text-sm">{r.risk_score}</td>
                      <td className="table-cell"><span className={s.badge}>{s.label}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Risk Events */}
        <div className="card p-0 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-900">Dhacdooyinka Khataraha</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="table-header">Dhacdada</th>
                  <th className="table-header">Dhibaatada</th>
                  <th className="table-header">Taariikhda</th>
                  <th className="table-header">Xaalad</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading && <tr><td colSpan={4} className="table-cell text-center py-6 text-gray-400">Xog la soo dejinayaa...</td></tr>}
                {!loading && events.length === 0 && <tr><td colSpan={4} className="table-cell text-center py-6 text-gray-400">Dhacdooyin ma jiraan</td></tr>}
                {events.map((e: any) => {
                  const sc = severityConfig[e.severity] || { badge: 'badge-gray', label: e.severity };
                  const st = statusConfig[e.status] || { badge: 'badge-gray', label: e.status };
                  return (
                    <tr key={e.event_id} className="hover:bg-gray-50">
                      <td className="table-cell">
                        <p className="text-sm font-medium">{e.title}</p>
                        <p className="text-xs text-gray-400">{e.category_name}</p>
                      </td>
                      <td className="table-cell"><span className={sc.badge}>{sc.label}</span></td>
                      <td className="table-cell text-xs text-gray-400">{formatDate(e.reported_at)}</td>
                      <td className="table-cell"><span className={st.badge}>{st.label}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* New Event Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
             onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md"
               onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h2 className="text-base font-semibold">Dhacdada Cusub Ku Diiwaangeli</h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 hover:bg-gray-100 rounded-lg">
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-3">
              {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">{error}</div>}
              <div>
                <label className="label">Cinwaanka Dhacdada *</label>
                <input required className="input" value={form.title}
                  placeholder="Dhacdada si gaaban u sharax..." onChange={e => set('title', e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Nooca Khatarka</label>
                  <select className="input" value={form.category_id} onChange={e => set('category_id', e.target.value)}>
                    <option value="1">Credit Risk</option>
                    <option value="2">Liquidity Risk</option>
                    <option value="3">Operational Risk</option>
                    <option value="4">Market Risk</option>
                    <option value="5">Compliance Risk</option>
                    <option value="6">Reputational Risk</option>
                  </select>
                </div>
                <div>
                  <label className="label">Dhibaatada</label>
                  <select className="input" value={form.severity} onChange={e => set('severity', e.target.value)}>
                    <option value="low">Hooseeya</option>
                    <option value="medium">Dhexdhexaad</option>
                    <option value="high">Sarreeya</option>
                    <option value="critical">Khatar Weyn</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="label">Sharaxaad</label>
                <textarea className="input h-20 resize-none" value={form.description}
                  placeholder="Faahfaahinta dhacdada..." onChange={e => set('description', e.target.value)} />
              </div>
              <div className="flex gap-3 pt-2 border-t border-gray-100">
                <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
                  <Save className="w-4 h-4" />
                  {saving ? 'La kaydaynayaa...' : 'Diiwaangeli'}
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
