'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, CheckCircle, XCircle, ChevronRight, DollarSign, Clock, FileSignature } from 'lucide-react';

function fc(n: number) { return '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2 }); }
function fd(d: string) { return d ? new Date(d).toLocaleDateString('en-GB') : '—'; }

const STATUS_CFG: Record<string, { badge: string; label: string; color: string }> = {
  draft:        { badge:'badge-gray', label:'Muswaada',    color:'#5F5E5A' },
  submitted:    { badge:'badge-info', label:'La gudbiyay', color:'#0C447C' },
  under_review: { badge:'badge-warn', label:'Daawaynta',   color:'#633806' },
  in_committee: { badge:'badge-warn', label:'Guddiga',     color:'#633806' },
  approved:     { badge:'badge-ok',   label:'Ansixan',     color:'#27500A' },
  rejected:     { badge:'badge-err',  label:'Diidmo',      color:'#501313' },
  disbursed:    { badge:'badge-ok',   label:'La bixiyay',  color:'#27500A' },
};

const HISTORY_ICON: Record<string, any> = {
  approved:  <CheckCircle className="w-3.5 h-3.5 text-[#27500A]" />,
  rejected:  <XCircle     className="w-3.5 h-3.5 text-[#A32D2D]" />,
  returned:  <Clock       className="w-3.5 h-3.5 text-[#633806]" />,
  comment:   <Clock       className="w-3.5 h-3.5 text-[#0C447C]" />,
  escalated: <ChevronRight className="w-3.5 h-3.5 text-ink-3" />,
};

export default function ApplicationDetailPage() {
  const { id }   = useParams();
  const [app,    setApp]    = useState<any>(null);
  const [hist,   setHist]   = useState<any[]>([]);
  const [acting, setActing] = useState(false);
  const [comment,setComment]= useState('');
  const [msg,    setMsg]    = useState('');
  const [creating, setCreating] = useState(false);

  const load = async () => {
    try {
      const [r1, r2] = await Promise.all([
        fetch(`/api/financing/applications/${id}`).then(r => r.json()),
        fetch(`/api/financing/applications/${id}/history`).then(r => r.json()).catch(() => ({ data: [] })),
      ]);
      setApp(r1.data); setHist(r2.data || []);
    } catch {}
  };

  useEffect(() => { load(); }, [id]);

  const doAction = async (action: string) => {
    setActing(true); setMsg('');
    try {
      const res = await fetch(`/api/financing/applications/${id}/approve`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, comments: comment }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      setMsg(action === 'approved' ? '✅ Waa la ansixiyay!' : action === 'rejected' ? '❌ Waa la diiday' : '✅ La gudbiyay');
      setComment(''); load();
    } catch (e: any) { setMsg('❌ ' + e.message); }
    finally { setActing(false); setTimeout(() => setMsg(''), 3000); }
  };

  const createContract = async () => {
    setCreating(true); setMsg('');
    try {
      const res = await fetch('/api/financing/contracts', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ application_id: Number(id), disbursement_mode: 'cash' }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      setMsg('✅ Heshiis la abuuray — ' + d.data.contract_no);
      load();
    } catch (e: any) { setMsg('❌ ' + e.message); }
    finally { setCreating(false); setTimeout(() => setMsg(''), 4000); }
  };

  if (!app) return (
    <div className="max-w-4xl space-y-4 animate-pulse">
      <div className="skeleton h-8 w-64 rounded" />
      <div className="grid grid-cols-3 gap-4">{[...Array(3)].map((_,i) => <div key={i} className="card h-32 skeleton" />)}</div>
    </div>
  );

  const sc     = STATUS_CFG[app.status] || STATUS_CFG.draft;
  const canAct = ['submitted','under_review','in_committee'].includes(app.status);
  const canDisburse = app.status === 'approved';

  const profit    = (app.requested_amount * app.profit_rate * app.requested_term) / (12 * 100);
  const total     = app.requested_amount + profit;
  const installment = total / (app.requested_term || 1);

  return (
    <div className="max-w-4xl space-y-5">

      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/financing/applications"
          className="w-9 h-9 flex items-center justify-center rounded-lg border border-border-1 bg-white hover:bg-surface-3 shadow-xs transition-colors">
          <ArrowLeft className="w-4 h-4 text-ink-2" />
        </Link>
        <div className="flex-1">
          <h1 className="page-title">Codsi #{app.application_no}</h1>
          <p className="page-sub">{app.customer_name} — {fd(app.application_date)}</p>
        </div>
        <span className={sc.badge + ' text-xs px-3 py-1'}>{sc.label}</span>
      </div>

      {msg && (
        <div className={`rounded-xl px-4 py-3 text-sm font-semibold border ${msg.startsWith('✅') ? 'text-[#27500A] border-[#C0DD97]' : 'text-[#501313] border-[#F7C1C1]'}`}
             style={{ background: msg.startsWith('✅') ? '#EAF3DE' : '#FCEBEB' }}>{msg}</div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { lbl:'Xadka La Codsaday', val: fc(app.requested_amount), color:'#534AB7' },
          { lbl:'Faa\'iidada',        val: fc(profit),                color:'#B45309' },
          { lbl:'Wadarta Bixinta',    val: fc(total),                 color:'#27500A' },
          { lbl:'Installment/Bil',    val: fc(installment),           color:'#0C447C' },
        ].map(c => (
          <div key={c.lbl} className="card text-center">
            <p className="text-lg font-bold" style={{ color: c.color }}>{c.val}</p>
            <p className="text-xs text-ink-3 mt-1">{c.lbl}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Details */}
        <div className="lg:col-span-2 space-y-4">
          <div className="card space-y-0">
            <p className="text-xs font-bold text-ink-3 uppercase tracking-widest mb-3">Xogta Codsiga</p>
            {[
              ['Macmiilka',       app.customer_name + ' (' + (app.customer_no || '') + ')'],
              ['Telefoon',        app.phone],
              ['Alaabta',         app.product_name],
              ['Faa\'iidada',     `${app.profit_rate}% / Sanad`],
              ['Mudada',          `${app.requested_term} Bilood`],
              ['Nooca Bixinta',   app.repayment_frequency || 'monthly'],
              ['Ujeedada',        app.purpose || '—'],
              ['Nooca Ganacsiga', app.business_type || '—'],
              ['Laanta',          app.branch_name],
              ['Sarkaalka',       app.officer_name || '—'],
            ].map(([k, v]) => (
              <div key={k as string} className="kv-row">
                <span className="kv-key">{k}</span>
                <span className="kv-val max-w-xs text-right">{v}</span>
              </div>
            ))}
          </div>

          {/* Repayment plan preview */}
          {app.requested_term > 0 && (
            <div className="card">
              <p className="text-xs font-bold text-ink-3 uppercase tracking-widest mb-3">Jadwal Dib-u-bixinta (Preview)</p>
              <div className="space-y-1.5">
                {[...Array(Math.min(4, app.requested_term))].map((_, i) => {
                  const d = new Date(); d.setMonth(d.getMonth() + i + 1);
                  return (
                    <div key={i} className="flex items-center justify-between py-1.5 border-b border-border-1 last:border-0 text-sm">
                      <span className="text-ink-3 text-xs">Installment #{i+1} — {d.toLocaleDateString('en-GB',{month:'short',year:'numeric'})}</span>
                      <span className="font-bold" style={{ color:'#534AB7' }}>{fc(installment)}</span>
                    </div>
                  );
                })}
                {app.requested_term > 4 && (
                  <p className="text-xs text-ink-3 text-center pt-1">... {app.requested_term - 4} installment oo kale</p>
                )}
              </div>
            </div>
          )}

          {/* Action panel */}
          {canAct && (
            <div className="card border-2" style={{ borderColor:'#FAEEDA', background:'#FFFDF8' }}>
              <p className="text-sm font-bold text-[#633806] mb-3">⏳ Tallaabooyinka Ansixinta</p>
              <div className="mb-3">
                <label className="label">Faallo (ikhtiyaar)</label>
                <input className="input" placeholder="Faalladaada..." value={comment} onChange={e => setComment(e.target.value)} />
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {app.status === 'submitted' && (
                  <button disabled={acting} onClick={() => doAction('forward_to_review')}
                    className="btn btn-secondary btn-sm border-[#B5D4F4] text-[#0C447C] hover:bg-[#E6F1FB]">
                    <ChevronRight className="w-3.5 h-3.5" /> Daawaynta u Dir
                  </button>
                )}
                {app.status === 'under_review' && (
                  <button disabled={acting} onClick={() => doAction('forward_to_committee')}
                    className="btn btn-secondary btn-sm border-[#CEC7F6] text-[#3C3489] hover:bg-[#EEEDFE]">
                    <ChevronRight className="w-3.5 h-3.5" /> Guddiga u Dir
                  </button>
                )}
                <button disabled={acting} onClick={() => doAction('approved')}
                  className="btn btn-sm text-white shadow-sm" style={{ background:'linear-gradient(135deg,#27500A,#3A7D10)' }}>
                  <CheckCircle className="w-3.5 h-3.5" /> Ansixii
                </button>
                <button disabled={acting} onClick={() => doAction('rejected')}
                  className="btn btn-danger btn-sm">
                  <XCircle className="w-3.5 h-3.5" /> Diid
                </button>
              </div>
            </div>
          )}

          {/* Create contract */}
          {canDisburse && (
            <div className="card border-2" style={{ borderColor:'#C0DD97', background:'#F5FAF0' }}>
              <div className="flex items-center gap-3">
                <FileSignature className="w-5 h-5 text-[#27500A]" />
                <div className="flex-1">
                  <p className="text-sm font-bold text-[#27500A]">✅ Codsigu waa la ansixiyay!</p>
                  <p className="text-xs text-[#3A7D10] mt-0.5">Heshiis abuuri lacagna bixin kartaa</p>
                </div>
                <button disabled={creating} onClick={createContract}
                  className="btn btn-sm text-white" style={{ background:'linear-gradient(135deg,#534AB7,#6B5FD3)' }}>
                  <DollarSign className="w-3.5 h-3.5" />
                  {creating ? 'La abuurayaa...' : 'Abuuri Heshiis'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* History sidebar */}
        <div className="space-y-4">
          <div className="card">
            <p className="text-xs font-bold text-ink-3 uppercase tracking-widest mb-4">Taariikhda Ansixinta</p>
            {hist.length === 0 ? (
              <p className="text-xs text-ink-4 text-center py-4">Taariikh ma jirto</p>
            ) : (
              <div className="space-y-3">
                {hist.map((h: any, i: number) => (
                  <div key={i} className="flex gap-2.5">
                    <div className="flex-shrink-0 mt-0.5">
                      {HISTORY_ICON[h.action] || <Clock className="w-3.5 h-3.5 text-ink-3" />}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-ink-1">{h.level_name || 'Nidaamka'}</p>
                      <p className="text-[11px] text-ink-3">{h.actioned_by || 'Auto'}</p>
                      {h.comments && <p className="text-[11px] text-ink-2 italic mt-0.5">"{h.comments}"</p>}
                      <p className="text-[10px] text-ink-4 mt-0.5">{fd(h.action_date)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Progress */}
          <div className="card">
            <p className="text-xs font-bold text-ink-3 uppercase tracking-widest mb-3">Horumarka</p>
            {[
              { step:'Codsi Gudbinta',  done: true },
              { step:'Daawaynta',       done: ['under_review','in_committee','approved','disbursed'].includes(app.status) },
              { step:'Guddiga',         done: ['in_committee','approved','disbursed'].includes(app.status) },
              { step:'Ansixin',         done: ['approved','disbursed'].includes(app.status) },
              { step:'Bixin Lacag',     done: app.status === 'disbursed' },
            ].map((s, i) => (
              <div key={i} className="flex items-center gap-2.5 py-2 border-b border-border-1 last:border-0">
                <div className={s.done ? 'step-dot-ok' : 'step-dot-off'} />
                <span className={`text-xs font-medium ${s.done ? 'text-ink-1' : 'text-ink-4'}`}>{s.step}</span>
                {s.done && <CheckCircle className="w-3 h-3 text-[#27500A] ml-auto" />}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
