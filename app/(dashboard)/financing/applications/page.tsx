'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, Filter } from 'lucide-react';

function fc(n: number) { return '$' + Number(n||0).toLocaleString(); }
function fd(d: string) { return d ? new Date(d).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'2-digit'}) : '—'; }

const STATUS: Record<string,{badge:string;label:string}> = {
  draft:        { badge:'badge-gray', label:'Muswaada' },
  submitted:    { badge:'badge-info', label:'La gudbiyay' },
  under_review: { badge:'badge-warn', label:'Daawaynta' },
  in_committee: { badge:'badge-warn', label:'Guddiga' },
  approved:     { badge:'badge-ok',   label:'Ansixan' },
  rejected:     { badge:'badge-err',  label:'Diidmo' },
  disbursed:    { badge:'badge-ok',   label:'La bixiyay' },
  withdrawn:    { badge:'badge-gray', label:'La joojiyay' },
};

const FILTERS = [
  { v:'',             l:'Dhammaan' },
  { v:'submitted',    l:'La gudbiyay' },
  { v:'under_review', l:'Daawaynta' },
  { v:'in_committee', l:'Guddiga' },
  { v:'approved',     l:'Ansixan' },
  { v:'disbursed',    l:'La bixiyay' },
  { v:'rejected',     l:'Diidmo' },
];

export default function ApplicationsPage() {
  const [apps,    setApps]    = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [status,  setStatus]  = useState('');

  const load = async (s: string) => {
    setLoading(true);
    try {
      const url  = s ? `/api/financing/applications?status=${s}` : '/api/financing/applications';
      const res  = await fetch(url);
      const data = await res.json();
      setApps(data.data || []);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(status); }, [status]);

  const counts = FILTERS.reduce((acc, f) => {
    acc[f.v] = f.v === '' ? apps.length : apps.filter((a: any) => a.status === f.v).length;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Codsiyada Maalgelin</h1>
          <p className="page-sub">{apps.length} codsi</p>
        </div>
        <Link href="/financing/applications/new" className="btn btn-primary">
          <Plus className="w-4 h-4" /> Codsi Cusub
        </Link>
      </div>

      {/* Summary strip */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { lbl:'Wadarta',   val: apps.length,                                            color:'#534AB7' },
          { lbl:'Sugaya',    val: apps.filter(a=>['submitted','under_review','in_committee'].includes(a.status)).length, color:'#633806' },
          { lbl:'Ansixan',   val: apps.filter(a=>a.status==='approved'||a.status==='disbursed').length, color:'#27500A' },
          { lbl:'Diidmo',    val: apps.filter(a=>a.status==='rejected').length,            color:'#A32D2D' },
        ].map(s => (
          <div key={s.lbl} className="card py-3 text-center">
            <p className="text-xl font-black" style={{ color: s.color }}>{s.val}</p>
            <p className="text-xs text-ink-3 font-medium mt-0.5">{s.lbl}</p>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <Filter className="w-3.5 h-3.5 text-ink-4 mr-1" />
        {FILTERS.map(f => (
          <button key={f.v} onClick={() => setStatus(f.v)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              status === f.v
                ? 'text-white shadow-sm'
                : 'bg-white border border-border-1 text-ink-3 hover:bg-surface-3'
            }`}
            style={status === f.v ? { background:'linear-gradient(135deg,#534AB7,#6B5FD3)' } : {}}>
            {f.l}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="section-card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="tbl-th">App No</th>
                <th className="tbl-th">Macmiil</th>
                <th className="tbl-th">Alaab</th>
                <th className="tbl-th">Laanta</th>
                <th className="tbl-th text-right">Xad</th>
                <th className="tbl-th">Taariikhda</th>
                <th className="tbl-th">Xaalad</th>
                <th className="tbl-th" />
              </tr>
            </thead>
            <tbody>
              {loading && [...Array(5)].map((_,i) => (
                <tr key={i} className="tbl-tr">
                  {[...Array(8)].map((_,j) => (
                    <td key={j} className="tbl-td"><div className="skeleton h-4 w-20 rounded" /></td>
                  ))}
                </tr>
              ))}
              {!loading && apps.length === 0 && (
                <tr><td colSpan={8}>
                  <div className="empty py-12">
                    <div className="empty-icon">📋</div>
                    <p className="empty-title">Codsiyada ma jiraan</p>
                    <p className="empty-sub">Codsi cusub bilow</p>
                  </div>
                </td></tr>
              )}
              {!loading && apps.map((app: any) => {
                const s = STATUS[app.status] || STATUS.draft;
                return (
                  <tr key={app.application_id} className="tbl-tr">
                    <td className="tbl-td font-mono text-xs font-bold text-ink-3">{app.application_no}</td>
                    <td className="tbl-td">
                      <p className="font-semibold text-ink-1">{app.customer_name}</p>
                      <p className="text-[11px] text-ink-4">{app.phone}</p>
                    </td>
                    <td className="tbl-td text-xs text-ink-3">{app.product_name}</td>
                    <td className="tbl-td text-xs text-ink-3">{app.branch_name}</td>
                    <td className="tbl-td text-right font-bold text-ink-1">{fc(app.requested_amount)}</td>
                    <td className="tbl-td text-xs text-ink-3">{fd(app.application_date)}</td>
                    <td className="tbl-td"><span className={s.badge}>{s.label}</span></td>
                    <td className="tbl-td">
                      <Link href={`/financing/applications/${app.application_id}`}
                        className="btn btn-ghost btn-sm text-[11px] font-bold"
                        style={{ color:'#534AB7' }}>
                        Fur →
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
