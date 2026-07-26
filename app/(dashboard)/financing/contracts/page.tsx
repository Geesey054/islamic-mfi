'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { TrendingUp, DollarSign, FileSignature, AlertTriangle } from 'lucide-react';

function fc(n: number) { return '$' + Number(n||0).toLocaleString('en-US',{minimumFractionDigits:2}); }
function fd(d: string) { return d ? new Date(d).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'2-digit'}) : '—'; }

const STATUS: Record<string,{badge:string;label:string}> = {
  pending_disbursement: { badge:'badge-warn', label:'Sugaya Lacag' },
  active:               { badge:'badge-ok',   label:'Firfircoon' },
  completed:            { badge:'badge-gray',  label:'Dhammaystay' },
  defaulted:            { badge:'badge-err',   label:'Default' },
  written_off:          { badge:'badge-err',   label:'La Tuuray' },
  restructured:         { badge:'badge-info',  label:'La Habeeyay' },
};

const FILTERS = [
  { v:'all',                  l:'Dhammaan' },
  { v:'active',               l:'Firfircoon' },
  { v:'pending_disbursement', l:'Sugaya Lacag' },
  { v:'completed',            l:'Dhammaystay' },
  { v:'defaulted',            l:'Default' },
];

export default function ContractsPage() {
  const [contracts, setContracts] = useState<any[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [filter,    setFilter]    = useState('all');

  useEffect(() => {
    setLoading(true);
    fetch('/api/financing/contracts').then(r=>r.json()).then(d => {
      setContracts(d.data || []);
    }).catch(()=>{}).finally(()=>setLoading(false));
  }, []);

  const shown = filter === 'all' ? contracts : contracts.filter(c => c.status === filter);

  const totalPortfolio  = contracts.reduce((a,c) => a + Number(c.approved_amount||0), 0);
  const totalOutstanding= contracts.reduce((a,c) => a + Number(c.outstanding||0), 0);
  const activeCount     = contracts.filter(c => c.status === 'active').length;
  const defaultCount    = contracts.filter(c => c.status === 'defaulted').length;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Heshiisyada Maalgelin</h1>
          <p className="page-sub">{contracts.length} heshiis</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { l:'Portfolio Wadarta',  v:fc(totalPortfolio),   icon:TrendingUp,    color:'#534AB7', bg:'#EEEDFE' },
          { l:'Hadhay',            v:fc(totalOutstanding), icon:DollarSign,    color:'#B45309', bg:'#FAEEDA' },
          { l:'Firfircoon',        v:activeCount,          icon:FileSignature, color:'#27500A', bg:'#EAF3DE' },
          { l:'Default',           v:defaultCount,         icon:AlertTriangle, color:'#A32D2D', bg:'#FCEBEB' },
        ].map(s => {
          const Icon = s.icon;
          return (
            <div key={s.l} className="card">
              <div className="inline-flex w-9 h-9 rounded-xl items-center justify-center mb-2.5"
                   style={{ background: s.bg }}>
                <Icon className="w-4 h-4" style={{ color: s.color }} />
              </div>
              <p className="text-xl font-black" style={{ color: s.color }}>{s.v}</p>
              <p className="stat-lbl">{s.l}</p>
            </div>
          );
        })}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1.5 flex-wrap">
        {FILTERS.map(f => (
          <button key={f.v} onClick={() => setFilter(f.v)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${filter === f.v ? 'text-white shadow-sm' : 'bg-white border border-border-1 text-ink-3 hover:bg-surface-3'}`}
            style={filter === f.v ? { background:'linear-gradient(135deg,#534AB7,#6B5FD3)' } : {}}>
            {f.l}
            {f.v !== 'all' && <span className="ml-1.5 opacity-70">({contracts.filter(c => c.status === f.v).length})</span>}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="section-card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr>
              <th className="tbl-th">Contract No</th>
              <th className="tbl-th">Macmiil</th>
              <th className="tbl-th">Alaab</th>
              <th className="tbl-th text-right">Ansixan</th>
              <th className="tbl-th text-right">Hadhay</th>
              <th className="tbl-th">Dhammaadka</th>
              <th className="tbl-th">Xaalad</th>
              <th className="tbl-th" />
            </tr></thead>
            <tbody>
              {loading && [...Array(5)].map((_,i) => (
                <tr key={i} className="tbl-tr">
                  {[...Array(8)].map((_,j) => <td key={j} className="tbl-td"><div className="skeleton h-4 w-20 rounded" /></td>)}
                </tr>
              ))}
              {!loading && shown.length === 0 && (
                <tr><td colSpan={8}>
                  <div className="empty py-12">
                    <div className="empty-icon"><FileSignature className="w-5 h-5 text-ink-3" /></div>
                    <p className="empty-title">Heshiisyo ma jiraan</p>
                    <p className="empty-sub">Codsi ansixan ka abuuri heshiis</p>
                  </div>
                </td></tr>
              )}
              {!loading && shown.map((c: any) => {
                const s = STATUS[c.status] || { badge:'badge-gray', label:c.status };
                return (
                  <tr key={c.contract_id} className="tbl-tr">
                    <td className="tbl-td font-mono text-xs font-black text-ink-2">{c.contract_no}</td>
                    <td className="tbl-td">
                      <p className="font-semibold text-ink-1">{c.customer_name}</p>
                      <p className="text-[10px] text-ink-4">{c.branch_name}</p>
                    </td>
                    <td className="tbl-td text-xs text-ink-3">{c.product_name}</td>
                    <td className="tbl-td text-right font-semibold">{fc(c.approved_amount)}</td>
                    <td className="tbl-td text-right font-black" style={{ color:'#B45309' }}>{fc(c.outstanding)}</td>
                    <td className="tbl-td text-xs text-ink-3">{fd(c.maturity_date)}</td>
                    <td className="tbl-td"><span className={s.badge}>{s.label}</span></td>
                    <td className="tbl-td">
                      <Link href={`/financing/contracts/${c.contract_id}`}
                        className="btn btn-ghost btn-sm text-[11px] font-bold"
                        style={{ color:'#534AB7' }}>Fur →</Link>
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
