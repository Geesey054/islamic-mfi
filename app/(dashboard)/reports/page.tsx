'use client';
import { useState, useEffect } from 'react';
import {
  TrendingUp, Users, FileText, AlertCircle, DollarSign,
  PiggyBank, Download, ExternalLink
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

function fc(n: number) { return '$' + Number(n||0).toLocaleString('en-US',{minimumFractionDigits:2}); }

const REPORT_CARDS = [
  { title:'Trial Balance',        sub:'Debit iyo Credit',       icon:'⚖️', color:'#534AB7' },
  { title:'Balance Sheet',        sub:'Hantida iyo Deynta',     icon:'📊', color:'#0C447C' },
  { title:'Income Statement',     sub:'Dakhliga & Kharashka',   icon:'📈', color:'#27500A' },
  { title:'Cash Flow',            sub:'Lacagta socodka',        icon:'💰', color:'#633806' },
  { title:'Portfolio Report',     sub:'Heshiisyada oo dhan',    icon:'📋', color:'#534AB7' },
  { title:'Arrears Report',       sub:'Dib-u-bixinta dhaaftay', icon:'⚠️', color:'#A32D2D' },
  { title:'Customer Report',      sub:'Macaamiisha oo dhan',    icon:'👥', color:'#0C447C' },
  { title:'Branch Performance',   sub:'Laamaha warbixintooda',  icon:'🏢', color:'#27500A' },
  { title:'Sharia Compliance',    sub:'Islamic Finance check',  icon:'☪️', color:'#534AB7' },
  { title:'Social Performance',   sub:'Saameynta bulshada',     icon:'🌍', color:'#633806' },
  { title:'Savings Report',       sub:'Kaydka wadarta',         icon:'🏦', color:'#0C447C' },
  { title:'Risk Report',          sub:'Khataraha nidaamka',     icon:'🛡️', color:'#A32D2D' },
];

export default function ReportsPage() {
  const [stats,    setStats]    = useState<any>({});
  const [byBranch, setByBranch] = useState<any[]>([]);
  const [aging,    setAging]    = useState<any[]>([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/reports').then(r=>r.json()),
      fetch('/api/reports?type=portfolio_aging').then(r=>r.json()),
      fetch('/api/financing/contracts').then(r=>r.json()),
    ]).then(([r1, r2, r3]) => {
      setStats(r1.data || {});
      setAging(r2.data || []);
      // Build branch breakdown from contracts
      const contracts = r3.data || [];
      const br: Record<string, any> = {};
      contracts.forEach((c: any) => {
        const k = c.branch_name || 'Kale';
        if (!br[k]) br[k] = { name: k.replace('Laanta ',''), contracts:0, outstanding:0 };
        br[k].contracts++;
        br[k].outstanding += Number(c.outstanding || 0);
      });
      setByBranch(Object.values(br));
    }).catch(()=>{}).finally(()=>setLoading(false));
  }, []);

  const kpis = [
    { l:'Portfolio', v:fc(stats.portfolio||0), icon: TrendingUp, color:'#534AB7', bg:'#EEEDFE' },
    { l:'Outstanding', v:fc(stats.outstanding||0), icon: DollarSign, color:'#B45309', bg:'#FAEEDA' },
    { l:'Macaamiisha', v:Number(stats.customers||0).toLocaleString(), icon: Users, color:'#0C447C', bg:'#E6F1FB' },
    { l:'Heshiisyo', v:Number(stats.active_contracts||0).toLocaleString(), icon: FileText, color:'#27500A', bg:'#EAF3DE' },
    { l:'Dhaafay',   v:Number(stats.overdue_count||0).toLocaleString(), icon: AlertCircle, color:'#A32D2D', bg:'#FCEBEB' },
    { l:'Kaydka', v:fc(stats.savings||0), icon: PiggyBank, color:'#534AB7', bg:'#EEEDFE' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Warbixinnada & Falanqaynta</h1>
        <p className="page-sub">Diiwaanka guud ee hay'adda</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {kpis.map(k => {
          const Icon = k.icon;
          return (
            <div key={k.l} className={loading ? 'stat-card animate-pulse' : 'stat-card'}>
              <div className="inline-flex w-9 h-9 rounded-xl items-center justify-center mb-3"
                   style={{ background: k.bg }}>
                <Icon className="w-4 h-4" style={{ color: k.color }} />
              </div>
              {loading ? (
                <div className="skeleton h-7 w-20 rounded mb-1.5" />
              ) : (
                <p className="stat-num">{k.v}</p>
              )}
              <p className="stat-lbl">{k.l}</p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Branch bar chart */}
        <div className="card">
          <p className="section-title mb-4">Portfolio — Laanta</p>
          {loading ? (
            <div className="skeleton h-48 rounded-xl" />
          ) : byBranch.length === 0 ? (
            <div className="empty h-48"><div className="empty-icon">🏢</div><p className="empty-title">Xog ma jirto</p></div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={byBranch} layout="vertical" barSize={18}>
                <XAxis type="number" tick={{ fontSize:10, fill:'#9DA1B4' }} axisLine={false} tickLine={false}
                       tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
                <YAxis type="category" dataKey="name" tick={{ fontSize:11, fill:'#6B6F85' }} axisLine={false} tickLine={false} width={80} />
                <Tooltip
                  contentStyle={{ background:'#1E1B4B', border:'none', borderRadius:'10px', fontSize:11, color:'#F1F3F9' }}
                  formatter={(v: any) => [`$${Number(v).toLocaleString()}`, 'Outstanding']} />
                <Bar dataKey="outstanding" radius={[0,4,4,0]}>
                  {byBranch.map((_: any, i: number) => (
                    <Cell key={i} fill={['#534AB7','#6B5FD3','#8F83E2','#AFA9EC'][i % 4]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Portfolio Aging */}
        <div className="card">
          <p className="section-title mb-4">Portfolio Aging</p>
          {loading ? (
            <div className="skeleton h-48 rounded-xl" />
          ) : aging.length === 0 ? (
            <div className="empty h-48 text-[#27500A]">
              <div className="empty-icon" style={{ background:'#EAF3DE' }}>✅</div>
              <p className="empty-title text-[#27500A]">Dhammaan installmentyada waa la bixi!</p>
              <p className="empty-sub">Ma jiraan dib-u-bixin dhaaftay</p>
            </div>
          ) : (
            <div className="space-y-3">
              {aging.map((a: any) => {
                const total = aging.reduce((s: number, x: any) => s + Number(x.overdue_amount || 0), 0);
                const pct   = total > 0 ? (Number(a.overdue_amount) / total * 100) : 0;
                const colors: Record<string, string> = {
                  'Current': '#27500A', '1-30 Days': '#633806',
                  '31-60 Days': '#A32D2D', '61-90 Days': '#7C1D1D', '90+ Days': '#500D0D',
                };
                const color = colors[a.aging_bucket] || '#534AB7';
                return (
                  <div key={a.aging_bucket}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-ink-2">{a.aging_bucket}</span>
                      <span className="text-xs font-bold" style={{ color }}>
                        {a.count} • ${Number(a.overdue_amount||0).toLocaleString()}
                      </span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width:`${pct}%`, background:color }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Report cards grid */}
      <div>
        <p className="section-title mb-4">Warbixinnada La Soo Dajin Karo</p>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {REPORT_CARDS.map(r => (
            <button key={r.title}
              className="card-hover flex items-start gap-3 p-4 text-left group">
              <span className="text-2xl flex-shrink-0">{r.icon}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-ink-1 truncate">{r.title}</p>
                <p className="text-[11px] text-ink-3 mt-0.5">{r.sub}</p>
              </div>
              <Download className="w-3.5 h-3.5 text-ink-4 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 mt-0.5" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
