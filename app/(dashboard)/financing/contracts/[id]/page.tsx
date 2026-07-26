'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft, Calendar, DollarSign, TrendingDown,
  CheckCircle, AlertTriangle, Printer
} from 'lucide-react';

function fc(n: number) { return '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2 }); }
function fd(d: string) { return d ? new Date(d).toLocaleDateString('en-GB') : '—'; }

const SCHED_BADGE: Record<string, string> = {
  pending: 'badge-gray', partial: 'badge-info',
  paid: 'badge-ok', overdue: 'badge-err', waived: 'badge-gray',
};
const SCHED_LBL: Record<string, string> = {
  pending: 'Sugaya', partial: 'Qayb', paid: 'Dhammaystay', overdue: 'Dhaafay', waived: 'La cafiyay',
};

export default function ContractDetailPage() {
  const { id }   = useParams();
  const [data,   setData]   = useState<any>(null);
  const [paying, setPaying] = useState<any>(null);
  const [msg,    setMsg]    = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    try {
      const res  = await fetch(`/api/financing/contracts/${id}`);
      const json = await res.json();
      setData(json.data);
    } catch {}
  };

  useEffect(() => { load(); }, [id]);

  const submitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/financing/repayments', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          schedule_id:     paying.schedule_id,
          contract_id:     Number(id),
          amount_paid:     parseFloat(paying.amount),
          payment_type_id: parseInt(paying.payment_type_id),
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

  if (!data) return (
    <div className="max-w-5xl space-y-4 animate-pulse">
      <div className="skeleton h-8 w-64 rounded" />
      <div className="grid grid-cols-4 gap-4">{[...Array(4)].map((_,i)=><div key={i} className="card h-24 skeleton" />)}</div>
    </div>
  );

  const { contract: c, schedule, payments } = data;
  const paidCount    = schedule?.filter((s: any) => s.status === 'paid').length || 0;
  const totalPaid    = schedule?.reduce((a: number, s: any) => a + Number(s.amount_paid || 0), 0) || 0;
  const overdueCount = schedule?.filter((s: any) => s.days_overdue > 0).length || 0;
  const pctPaid      = c.total_payable > 0 ? (totalPaid / c.total_payable) * 100 : 0;

  const STATUS_CFG: Record<string, { badge: string; label: string }> = {
    pending_disbursement: { badge:'badge-warn', label:'Sugaya Lacag' },
    active:               { badge:'badge-ok',   label:'Firfircoon' },
    completed:            { badge:'badge-gray',  label:'Dhammaystay' },
    defaulted:            { badge:'badge-err',   label:'Default' },
  };
  const sc = STATUS_CFG[c.status] || { badge:'badge-gray', label: c.status };

  return (
    <div className="max-w-5xl space-y-5">

      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/financing/contracts"
          className="w-9 h-9 flex items-center justify-center rounded-lg border border-border-1 bg-white hover:bg-surface-3 shadow-xs">
          <ArrowLeft className="w-4 h-4 text-ink-2" />
        </Link>
        <div className="flex-1">
          <h1 className="page-title font-mono">{c.contract_no}</h1>
          <p className="page-sub">{c.customer_name} — {c.product_name}</p>
        </div>
        <span className={sc.badge}>{sc.label}</span>
        <button className="btn btn-secondary btn-sm" onClick={() => window.print()}>
          <Printer className="w-3.5 h-3.5" /> Print
        </button>
      </div>

      {msg && (
        <div className={`rounded-xl px-4 py-3 text-sm font-semibold border ${msg.startsWith('✅') ? 'text-[#27500A] border-[#C0DD97]' : 'text-[#501313] border-[#F7C1C1]'}`}
             style={{ background: msg.startsWith('✅') ? '#EAF3DE' : '#FCEBEB' }}>{msg}</div>
      )}

      {/* Alert if overdue */}
      {overdueCount > 0 && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl border border-[#F7C1C1]"
             style={{ background:'#FCEBEB' }}>
          <AlertTriangle className="w-4 h-4 text-[#A32D2D]" />
          <span className="text-sm font-semibold text-[#501313]">
            {overdueCount} installment oo dhaafay waqtigii
          </span>
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { lbl:'Xadka Ansixan',  val: fc(c.approved_amount),  icon: DollarSign,   color:'#534AB7' },
          { lbl:'La Bixiyay',     val: fc(totalPaid),           icon: CheckCircle,  color:'#27500A' },
          { lbl:'Hadhay',         val: fc(c.outstanding),       icon: TrendingDown, color:'#B45309' },
          { lbl:'Faa\'iidada',    val: fc(c.profit_amount),     icon: Calendar,     color:'#0C447C' },
        ].map(k => {
          const Icon = k.icon;
          return (
            <div key={k.lbl} className="card">
              <div className="flex items-center gap-2 mb-2">
                <Icon className="w-4 h-4" style={{ color: k.color }} />
                <span className="text-xs text-ink-3 font-medium">{k.lbl}</span>
              </div>
              <p className="text-xl font-bold" style={{ color: k.color }}>{k.val}</p>
            </div>
          );
        })}
      </div>

      {/* Progress bar */}
      <div className="card py-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-ink-2">Horumarka Dib-u-bixinta</span>
          <span className="text-xs font-bold" style={{ color:'#534AB7' }}>{paidCount}/{schedule?.length || 0} installment — {pctPaid.toFixed(1)}%</span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width:`${pctPaid}%` }} />
        </div>
        <div className="flex justify-between mt-1.5">
          <span className="text-[10px] text-ink-4">La bilaabay: {fd(c.contract_date)}</span>
          <span className="text-[10px] text-ink-4">Dhammaad: {fd(c.maturity_date)}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Contract info */}
        <div className="card space-y-0">
          <p className="text-xs font-bold text-ink-3 uppercase tracking-widest mb-3">Faahfaahinta</p>
          {[
            ['Macmiilka',        c.customer_name],
            ['Lambarka',         c.customer_no],
            ['Laanta',           c.branch_name],
            ['Sarkaalka',        c.officer_name || '—'],
            ['Taariikhda',       fd(c.contract_date)],
            ['Bixinta 1aad',     fd(c.first_payment_date)],
            ['Dhammaadka',       fd(c.maturity_date)],
            ['Faa\'iidada %',    `${c.profit_rate}%`],
            ['Mudada',           `${c.term_months} Bilood`],
            ['Habka Bixinta',    c.frequency],
            ['Wadarta Bixinta',  fc(c.total_payable)],
          ].map(([k, v]) => (
            <div key={k as string} className="kv-row">
              <span className="kv-key">{k}</span>
              <span className="kv-val">{v}</span>
            </div>
          ))}
        </div>

        {/* Schedule */}
        <div className="lg:col-span-2 section-card">
          <div className="section-hdr">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" style={{ color:'#534AB7' }} />
              <p className="section-title">Jadwalka Dib-u-bixinta</p>
            </div>
          </div>
          <div className="overflow-x-auto max-h-80 overflow-y-auto">
            <table className="w-full">
              <thead className="sticky top-0">
                <tr>
                  <th className="tbl-th">#</th>
                  <th className="tbl-th">Taariikhda</th>
                  <th className="tbl-th text-right">Xadka</th>
                  <th className="tbl-th text-right">Bixiyay</th>
                  <th className="tbl-th text-right">Hadhay</th>
                  <th className="tbl-th">Xaalad</th>
                  <th className="tbl-th">Bixin</th>
                </tr>
              </thead>
              <tbody>
                {(schedule || []).map((s: any) => (
                  <tr key={s.schedule_id}
                      className={`tbl-tr ${s.days_overdue > 0 ? 'bg-[#FCEBEB]/30' : ''}`}>
                    <td className="tbl-td text-center text-ink-3 text-xs">#{s.installment_no}</td>
                    <td className="tbl-td text-xs text-ink-2">{fd(s.due_date)}</td>
                    <td className="tbl-td text-right text-xs">{fc(s.amount_due)}</td>
                    <td className="tbl-td text-right text-xs text-[#27500A] font-semibold">{fc(s.amount_paid)}</td>
                    <td className="tbl-td text-right text-xs font-bold text-[#B45309]">{fc(s.balance)}</td>
                    <td className="tbl-td">
                      <span className={SCHED_BADGE[s.status] || 'badge-gray'}>
                        {s.days_overdue > 0 ? `${s.days_overdue}d` : SCHED_LBL[s.status] || s.status}
                      </span>
                    </td>
                    <td className="tbl-td">
                      {s.status !== 'paid' && s.status !== 'waived' && (
                        <button
                          onClick={() => setPaying({ schedule_id: s.schedule_id, amount: String(s.balance), payment_type_id:'1', ref:'' })}
                          className="btn btn-primary btn-sm px-2.5 py-1 text-[11px]">
                          Bixin
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Payment history */}
      {payments?.length > 0 && (
        <div className="section-card">
          <div className="section-hdr">
            <p className="section-title">Taariikhda Lacag Bixinta</p>
          </div>
          <table className="w-full">
            <thead><tr>
              <th className="tbl-th">Taariikhda</th>
              <th className="tbl-th text-right">Lacagta</th>
              <th className="tbl-th">Habka</th>
              <th className="tbl-th">Reference</th>
              <th className="tbl-th">La Qaatay</th>
            </tr></thead>
            <tbody>
              {payments.map((p: any) => (
                <tr key={p.repayment_id} className="tbl-tr">
                  <td className="tbl-td text-xs">{fd(p.payment_date)}</td>
                  <td className="tbl-td text-right font-bold text-[#27500A]">{fc(p.amount_paid)}</td>
                  <td className="tbl-td text-xs text-ink-3">{p.payment_type_name || 'Cash'}</td>
                  <td className="tbl-td font-mono text-xs text-ink-4">{p.reference_no || '—'}</td>
                  <td className="tbl-td text-xs text-ink-3">{p.received_by_name || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Payment modal */}
      {paying && (
        <div className="modal-overlay" onClick={() => setPaying(null)}>
          <form onSubmit={submitPayment} onClick={e => e.stopPropagation()} className="modal-box max-w-sm">
            <div className="modal-hdr">
              <h3 className="text-base font-bold text-ink-1">Lacag Bixin</h3>
              <button type="button" onClick={() => setPaying(null)} className="btn-icon btn-ghost">✕</button>
            </div>
            <div className="modal-body">
              <div className="field">
                <label className="label">Lacagta ($)</label>
                <input required type="number" step="0.01" className="input"
                  value={paying.amount}
                  onChange={e => setPaying((p: any) => ({...p, amount: e.target.value}))} />
              </div>
              <div className="field">
                <label className="label">Hababka Bixinta</label>
                <select className="input" value={paying.payment_type_id}
                  onChange={e => setPaying((p: any) => ({...p, payment_type_id: e.target.value}))}>
                  <option value="1">Cash</option>
                  <option value="2">EVC Plus</option>
                  <option value="3">Zaad</option>
                  <option value="4">E-Dahab</option>
                  <option value="5">Bank Transfer</option>
                </select>
              </div>
              <div className="field">
                <label className="label">Reference No</label>
                <input className="input" placeholder="TXN-..."
                  value={paying.ref}
                  onChange={e => setPaying((p: any) => ({...p, ref: e.target.value}))} />
              </div>
            </div>
            <div className="modal-ftr">
              <button type="button" onClick={() => setPaying(null)} className="btn btn-secondary">Jooji</button>
              <button type="submit" disabled={submitting} className="btn btn-primary">
                {submitting ? 'Kaydaynayaa...' : '✓ Xaqiiji Bixinta'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
