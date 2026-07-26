'use client';
import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { CheckCircle, XCircle, ChevronDown, Eye, Clock } from 'lucide-react';

function fc(n: number) { return '$' + Number(n||0).toLocaleString(); }
function fd(d: string) { return d ? new Date(d).toLocaleDateString('en-GB',{day:'2-digit',month:'short'}) : '—'; }

const STATUS: Record<string,{badge:string;label:string}> = {
  submitted:    { badge:'badge-info', label:'La gudbiyay' },
  under_review: { badge:'badge-warn', label:'Daawaynta' },
  in_committee: { badge:'badge-warn', label:'Guddiga' },
};

export default function ApprovalsPage() {
  const [apps,    setApps]    = useState<any[]>([]);
  const [decided, setDecided] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded,setExpanded]= useState<number|null>(null);
  const [comment, setComment] = useState('');
  const [acting,  setActing]  = useState<number|null>(null);
  const [msg,     setMsg]     = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res  = await fetch('/api/financing/applications');
      const data = await res.json();
      const all  = data.data || [];
      setApps(all.filter((a: any) => ['submitted','under_review','in_committee'].includes(a.status)));
      setDecided(all.filter((a: any) => ['approved','rejected'].includes(a.status)).slice(0,6));
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const doAction = async (appId: number, action: string) => {
    setActing(appId);
    try {
      const res = await fetch(`/api/financing/applications/${appId}/approve`, {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ action, comments: comment }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      const label = action === 'approved' ? '✅ Waa la ansixiyay!' : action === 'rejected' ? '❌ Waa la diiday' : '↗ La gudbiyay';
      setMsg(label); setExpanded(null); setComment('');
      setTimeout(() => { setMsg(''); load(); }, 1500);
    } catch (e: any) { setMsg('❌ ' + e.message); }
    finally { setActing(null); }
  };

  const pending = apps.filter(a => a.status === 'submitted').length;
  const review  = apps.filter(a => a.status === 'under_review').length;
  const comm    = apps.filter(a => a.status === 'in_committee').length;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="page-title">Ansixinta Codsiyada</h1>
        <p className="page-sub">{apps.length} codsi oo sugaya go'aan</p>
      </div>

      {msg && (
        <div className={`rounded-xl px-4 py-3 text-sm font-bold border ${msg.startsWith('✅') || msg.startsWith('↗') ? 'text-[#27500A] border-[#C0DD97]' : 'text-[#501313] border-[#F7C1C1]'}`}
             style={{ background: msg.startsWith('❌') ? '#FCEBEB' : '#EAF3DE' }}>
          {msg}
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { l:'La gudbiyay',  v:pending, color:'#0C447C', bg:'#E6F1FB' },
          { l:'Daawaynta',    v:review,  color:'#633806', bg:'#FAEEDA' },
          { l:'Guddiga',      v:comm,    color:'#534AB7', bg:'#EEEDFE' },
        ].map(s => (
          <div key={s.l} className="card text-center py-4">
            <p className="text-3xl font-black" style={{ color: s.color }}>{s.v}</p>
            <p className="text-xs text-ink-3 font-medium mt-1">{s.l}</p>
          </div>
        ))}
      </div>

      {/* Pending apps */}
      <div className="section-card">
        <div className="section-hdr">
          <p className="section-title">Codsiyada Sugaya Go'aanka</p>
          <span className="badge-warn">{apps.length} Sugaya</span>
        </div>

        {loading && (
          <div className="p-6 space-y-3">
            {[...Array(3)].map((_,i) => <div key={i} className="skeleton h-16 rounded-xl" />)}
          </div>
        )}

        {!loading && apps.length === 0 && (
          <div className="empty py-14">
            <div className="empty-icon" style={{ background:'#EAF3DE' }}>
              <CheckCircle className="w-6 h-6 text-[#27500A]" />
            </div>
            <p className="empty-title text-[#27500A]">Dhammaan waa la go'aamiyay!</p>
            <p className="empty-sub">Ma jiraan codsiyad sugaya</p>
          </div>
        )}

        {!loading && apps.map((app: any) => {
          const s    = STATUS[app.status] || STATUS.submitted;
          const open = expanded === app.application_id;
          return (
            <div key={app.application_id} className="border-b border-border-1 last:border-0">
              {/* Row */}
              <div className="flex items-center gap-3 px-5 py-4 hover:bg-surface-2 transition-colors">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-bold text-ink-1">{app.customer_name}</p>
                    <span className="font-mono text-[10px] text-ink-4">{app.application_no}</span>
                    <span className={s.badge}>{s.label}</span>
                  </div>
                  <p className="text-xs text-ink-3 mt-0.5">
                    {app.product_name} • {fc(app.requested_amount)} • {fd(app.application_date)}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <Link href={`/financing/applications/${app.application_id}`}
                    className="btn btn-ghost btn-sm" style={{ color:'#534AB7' }}>
                    <Eye className="w-3.5 h-3.5" />
                  </Link>
                  <button onClick={() => { setExpanded(open ? null : app.application_id); setComment(''); }}
                    className={`btn btn-sm transition-all ${open ? 'btn-primary' : 'btn-secondary'}`}>
                    Fal <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
                  </button>
                </div>
              </div>

              {/* Action panel */}
              {open && (
                <div className="mx-5 mb-4 p-4 rounded-2xl border-2 border-dashed border-border-2 bg-surface-2">
                  <div className="flex items-end gap-3">
                    <div className="flex-1">
                      <label className="label">Faallo (ikhtiyaar)</label>
                      <input className="input" placeholder="Faalladaada ku dar..."
                        value={comment} onChange={e => setComment(e.target.value)} />
                    </div>
                    <div className="flex gap-2 pb-0.5">
                      {app.status === 'submitted' && (
                        <button disabled={!!acting} onClick={() => doAction(app.application_id,'forward_to_review')}
                          className="btn btn-secondary btn-sm border-[#B5D4F4] text-[#0C447C] hover:bg-[#E6F1FB]">
                          <Clock className="w-3.5 h-3.5" /> Daawaynta
                        </button>
                      )}
                      {app.status === 'under_review' && (
                        <button disabled={!!acting} onClick={() => doAction(app.application_id,'forward_to_committee')}
                          className="btn btn-secondary btn-sm border-[#CEC7F6] text-[#3C3489] hover:bg-[#EEEDFE]">
                          <Clock className="w-3.5 h-3.5" /> Guddi
                        </button>
                      )}
                      <button disabled={!!acting} onClick={() => doAction(app.application_id,'approved')}
                        className="btn btn-sm text-white"
                        style={{ background:'linear-gradient(135deg,#27500A,#3A7D10)' }}>
                        <CheckCircle className="w-3.5 h-3.5" />
                        {acting === app.application_id ? '...' : 'Ansixii'}
                      </button>
                      <button disabled={!!acting} onClick={() => doAction(app.application_id,'rejected')}
                        className="btn btn-danger btn-sm">
                        <XCircle className="w-3.5 h-3.5" /> Diid
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Recently decided */}
      {decided.length > 0 && (
        <div className="section-card">
          <div className="section-hdr">
            <p className="section-title">Dhawaan La Go'aamiyay</p>
          </div>
          <table className="w-full">
            <thead><tr>
              <th className="tbl-th">Macmiil</th>
              <th className="tbl-th">Alaab</th>
              <th className="tbl-th text-right">Xad</th>
              <th className="tbl-th">Xaalad</th>
              <th className="tbl-th" />
            </tr></thead>
            <tbody>
              {decided.map((a: any) => (
                <tr key={a.application_id} className="tbl-tr">
                  <td className="tbl-td font-semibold">{a.customer_name}</td>
                  <td className="tbl-td text-xs text-ink-3">{a.product_name}</td>
                  <td className="tbl-td text-right font-bold">{fc(a.requested_amount)}</td>
                  <td className="tbl-td">
                    <span className={a.status === 'approved' ? 'badge-ok' : 'badge-err'}>
                      {a.status === 'approved' ? 'Ansixan' : 'Diidmo'}
                    </span>
                  </td>
                  <td className="tbl-td">
                    {a.status === 'approved' && (
                      <Link href={`/financing/applications/${a.application_id}`}
                        className="text-xs font-bold hover:underline" style={{ color:'#534AB7' }}>
                        Heshiis →
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
