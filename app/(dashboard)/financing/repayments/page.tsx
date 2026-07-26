'use client';
import { useState, useEffect, useCallback } from 'react';
import { AlertTriangle, Calendar, CheckCircle, DollarSign } from 'lucide-react';

function fc(n: number) { return '$' + Number(n||0).toLocaleString('en-US',{minimumFractionDigits:2}); }
function fd(d: string) { return d ? new Date(d).toLocaleDateString('en-GB',{day:'2-digit',month:'short'}) : '—'; }

const SCHED_BADGE: Record<string,string> = {
  pending:'badge-gray', partial:'badge-info', paid:'badge-ok', overdue:'badge-err', waived:'badge-gray',
};
const SCHED_LBL: Record<string,string> = {
  pending:'Sugaya', partial:'Qayb', paid:'La bixiyay', overdue:'Dhaafay', waived:'La cafiyay',
};

export default function RepaymentsPage() {
  const [schedules, setSchedules] = useState<any[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [paying,    setPaying]    = useState<any>(null);
  const [submitting,setSubmitting]= useState(false);
  const [msg,       setMsg]       = useState('');
  const [tab,       setTab]       = useState<'overdue'|'upcoming'>('overdue');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res  = await fetch('/api/financing/repayments');
      const data = await res.json();
      setSchedules(data.data || []);
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const overdue  = schedules.filter(s => Number(s.days_overdue) > 0);
  const upcoming = schedules.filter(s => Number(s.days_overdue) === 0);
  const totalOv  = overdue.reduce((a, s) => a + Number(s.balance||0), 0);
  const totalUp  = upcoming.reduce((a, s) => a + Number(s.balance||0), 0);

  const submitPay = async (e: React.FormEvent) => {
    e.preventDefault(); setSubmitting(true);
    try {
      const res = await fetch('/api/financing/repayments', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({
          schedule_id:     paying.schedule_id,
          contract_id:     paying.contract_id,
          amount_paid:     parseFloat(paying.amount),
          payment_type_id: parseInt(paying.type_id),
          reference_no:    paying.ref || null,
        }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      setMsg('✅ Lacag bixinta waa la diiwaangeliyay!');
      setPaying(null); load();
    } catch (e: any) { setMsg('❌ ' + e.message); }
    finally { setSubmitting(false); setTimeout(() => setMsg(''), 3000); }
  };

  const rows = tab === 'overdue' ? overdue : upcoming;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="page-title">Dib-u-bixinta</h1>
        <p className="page-sub">{overdue.length} dhaafay — {upcoming.length} sugaya</p>
      </div>

      {msg && (
        <div className={`rounded-xl px-4 py-3 text-sm font-bold border ${msg.startsWith('✅') ? 'text-[#27500A] border-[#C0DD97]' : 'text-[#501313] border-[#F7C1C1]'}`}
             style={{ background: msg.startsWith('❌') ? '#FCEBEB' : '#EAF3DE' }}>{msg}</div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="card border-2" style={{ borderColor:'#F7C1C1' }}>
          <AlertTriangle className="w-5 h-5 mb-2" style={{ color:'#A32D2D' }} />
          <p className="text-2xl font-black" style={{ color:'#A32D2D' }}>{overdue.length}</p>
          <p className="stat-lbl">Installment Dhaafay</p>
          <p className="text-xs font-bold mt-1" style={{ color:'#A32D2D' }}>{fc(totalOv)}</p>
        </div>
        <div className="card border-2" style={{ borderColor:'#FAC775' }}>
          <Calendar className="w-5 h-5 mb-2" style={{ color:'#633806' }} />
          <p className="text-2xl font-black" style={{ color:'#633806' }}>{upcoming.length}</p>
          <p className="stat-lbl">Sugaya Bixinta</p>
          <p className="text-xs font-bold mt-1" style={{ color:'#633806' }}>{fc(totalUp)}</p>
        </div>
        <div className="card">
          <DollarSign className="w-5 h-5 mb-2 text-ink-3" />
          <p className="text-2xl font-black text-ink-1">{schedules.length}</p>
          <p className="stat-lbl">Wadarta Installmentyada</p>
        </div>
        <div className="card" style={{ background:'linear-gradient(135deg,#1A1640,#2D2870)' }}>
          <CheckCircle className="w-5 h-5 mb-2 text-[#8F83E2]" />
          <p className="text-2xl font-black text-white">{fc(totalOv + totalUp)}</p>
          <p className="text-xs font-medium text-[#6B6F85] mt-1.5">Wadarta Hadhay</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {(['overdue','upcoming'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${tab === t ? 'text-white shadow-sm' : 'bg-white border border-border-1 text-ink-3 hover:bg-surface-3'}`}
            style={tab === t ? { background:'linear-gradient(135deg,#534AB7,#6B5FD3)' } : {}}>
            {t === 'overdue' ? `⚠️ Dhaafay (${overdue.length})` : `📅 Sugaya (${upcoming.length})`}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="section-card">
        {loading ? (
          <div className="p-6 space-y-3">{[...Array(5)].map((_,i)=><div key={i} className="skeleton h-14 rounded-xl" />)}</div>
        ) : rows.length === 0 ? (
          <div className="empty py-14">
            <div className="empty-icon" style={{ background: tab==='overdue'?'#EAF3DE':'#EEEDFE' }}>
              {tab === 'overdue' ? '✅' : '📅'}
            </div>
            <p className="empty-title">{tab==='overdue' ? 'Dib-u-bixinta dhaafay ma jirto' : 'Jadwal ma jiro'}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr>
                <th className="tbl-th">Macmiil</th>
                <th className="tbl-th">Contract</th>
                <th className="tbl-th text-center">#</th>
                <th className="tbl-th">Taariikhda</th>
                <th className="tbl-th text-right">Xadka</th>
                <th className="tbl-th text-right">Hadhay</th>
                {tab === 'overdue' && <th className="tbl-th">Maalmood</th>}
                <th className="tbl-th">Xaalad</th>
                <th className="tbl-th">Bixin</th>
              </tr></thead>
              <tbody>
                {rows.map((s: any) => (
                  <tr key={s.schedule_id}
                      className={`tbl-tr ${Number(s.days_overdue)>0 ? 'bg-[#FCEBEB]/20' : ''}`}>
                    <td className="tbl-td">
                      <p className="font-semibold text-sm">{s.customer_name}</p>
                      <p className="text-[10px] text-ink-4">{s.phone}</p>
                    </td>
                    <td className="tbl-td font-mono text-xs text-ink-3">{s.contract_no}</td>
                    <td className="tbl-td text-center text-ink-3 text-xs">#{s.installment_no}</td>
                    <td className="tbl-td text-xs text-ink-2">{fd(s.due_date)}</td>
                    <td className="tbl-td text-right text-sm">{fc(s.amount_due)}</td>
                    <td className="tbl-td text-right font-black" style={{ color:'#B45309' }}>{fc(s.balance)}</td>
                    {tab === 'overdue' && (
                      <td className="tbl-td">
                        <span className="badge-err">{s.days_overdue}d</span>
                      </td>
                    )}
                    <td className="tbl-td">
                      <span className={SCHED_BADGE[s.status]||'badge-gray'}>
                        {SCHED_LBL[s.status]||s.status}
                      </span>
                    </td>
                    <td className="tbl-td">
                      {s.status !== 'paid' && s.status !== 'waived' && (
                        <button onClick={() => setPaying({ schedule_id:s.schedule_id, contract_id:s.contract_id, amount:String(s.balance), type_id:'1', ref:'' })}
                          className="btn btn-primary btn-sm">
                          Bixin
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Payment Modal */}
      {paying && (
        <div className="modal-overlay" onClick={() => setPaying(null)}>
          <form onSubmit={submitPay} onClick={e => e.stopPropagation()} className="modal-box max-w-sm">
            <div className="modal-hdr">
              <h3 className="text-base font-bold">💳 Lacag Bixin</h3>
              <button type="button" onClick={() => setPaying(null)} className="btn-icon btn-ghost">✕</button>
            </div>
            <div className="modal-body">
              <div className="field">
                <label className="label">Lacagta ($)</label>
                <input required type="number" step="0.01" className="input text-lg font-bold"
                  value={paying.amount}
                  onChange={e => setPaying((p: any) => ({...p, amount: e.target.value}))} />
              </div>
              <div className="field">
                <label className="label">Hababka Bixinta</label>
                <select className="input" value={paying.type_id}
                  onChange={e => setPaying((p: any) => ({...p, type_id: e.target.value}))}>
                  <option value="1">💵 Cash</option>
                  <option value="2">📱 EVC Plus</option>
                  <option value="3">📱 Zaad</option>
                  <option value="4">📱 E-Dahab</option>
                  <option value="5">🏦 Bank Transfer</option>
                </select>
              </div>
              <div className="field">
                <label className="label">Reference No (ikhtiyaar)</label>
                <input className="input" placeholder="TXN-12345..."
                  value={paying.ref}
                  onChange={e => setPaying((p: any) => ({...p, ref: e.target.value}))} />
              </div>
            </div>
            <div className="modal-ftr">
              <button type="button" onClick={() => setPaying(null)} className="btn btn-secondary">Jooji</button>
              <button type="submit" disabled={submitting} className="btn btn-primary">
                {submitting ? '⏳ Kaydaynayaa...' : '✓ Xaqiiji Lacag Bixinta'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
