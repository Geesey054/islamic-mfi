'use client';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';
import Link from 'next/link';
import {
  TrendingUp, Users, FileText, AlertCircle, Building2,
  DollarSign, Plus, ArrowUpRight, Clock, CheckCircle,
  PiggyBank, Landmark, ArrowRight,
} from 'lucide-react';

/* ── helpers ── */
function fc(n: number) {
  if (n >= 1_000_000) return '$' + (n / 1_000_000).toFixed(2) + 'M';
  if (n >= 1_000)     return '$' + (n / 1_000).toFixed(1) + 'K';
  return '$' + Number(n || 0).toLocaleString();
}
function fd(d: string) {
  return new Date(d).toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'2-digit' });
}

const STATUS_BADGE: Record<string, string> = {
  draft:'badge-gray', submitted:'badge-info', under_review:'badge-warn',
  in_committee:'badge-warn', approved:'badge-ok', rejected:'badge-err', disbursed:'badge-ok',
};
const STATUS_LBL: Record<string, string> = {
  draft:'Muswaada', submitted:'La gudbiyay', under_review:'Daawaynta',
  in_committee:'Guddiga', approved:'Ansixan', rejected:'Diidmo', disbursed:'La bixiyay',
};

const PIE_COLORS = ['#534AB7','#8F83E2','#AFA9EC','#CEC7F6'];

const FALLBACK_TREND = [
  { month:'Jan', disbursed:38000, collected:31000 },
  { month:'Feb', disbursed:42000, collected:38000 },
  { month:'Mar', disbursed:35000, collected:32000 },
  { month:'Apr', disbursed:51000, collected:44000 },
  { month:'May', disbursed:46000, collected:41000 },
  { month:'Jun', disbursed:58000, collected:51000 },
];

const QUICK = [
  { href:'/customers/new',              icon: Users,       label:'Macmiil Cusub',   bg:'#EEEDFE', color:'#534AB7' },
  { href:'/financing/applications/new', icon: FileText,    label:'Codsi Cusub',     bg:'#E6F1FB', color:'#0C447C' },
  { href:'/financing/approvals',        icon: CheckCircle, label:'Ansixinta',       bg:'#FAEEDA', color:'#633806' },
  { href:'/financing/repayments',       icon: Clock,       label:'Dib-u-bixinta',   bg:'#EAF3DE', color:'#27500A' },
  { href:'/savings',                    icon: PiggyBank,   label:'Kaydka',          bg:'#E6F1FB', color:'#0C447C' },
  { href:'/reports',                    icon: TrendingUp,  label:'Warbixinnada',    bg:'#EEEDFE', color:'#534AB7' },
];

export default function DashboardClient({ data, user }: { data: any; user: any }) {
  const s   = data.summary || {};
  const trend = data.monthlyTrend?.length ? data.monthlyTrend : FALLBACK_TREND;
  const pie   = data.portfolioByProduct || [];

  const kpis = [
    { label:'Portfolio',        value: fc(s.portfolio),     icon: Landmark,     grad:['#534AB7','#3C3489'], trend:'+8.3%', up:true  },
    { label:'Outstanding',      value: fc(s.outstanding),   icon: TrendingUp,   grad:['#D97706','#B45309'], trend:'Hadhay', up:false },
    { label:'Macaamiisha',      value: Number(s.customers||0).toLocaleString(), icon: Users,  grad:['#0C447C','#185FA5'], trend:'+142', up:true },
    { label:'Heshiisyo Active', value: Number(s.contracts||0).toLocaleString(), icon: FileText, grad:['#27500A','#3A7D10'], trend:'+23', up:true  },
    { label:'Sugaya Ansixin',   value: Number(s.pending||0).toLocaleString(),   icon: AlertCircle, grad:['#633806','#92530A'], trend:'Deg-deg', up:false },
    { label:'Kaydka Wadarta',   value: fc(s.savings),       icon: PiggyBank,    grad:['#185FA5','#0C447C'], trend:fc(s.savings), up:true },
  ];

  return (
    <div className="space-y-6">

      {/* ── Page Header ── */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="page-title">
            Salaan, {user?.name?.split(' ')[0] || 'Admin'} 👋
          </h1>
          <p className="page-sub">
            {new Date().toLocaleDateString('en-GB',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}
          </p>
        </div>
        <div className="flex gap-2 items-center">
          <Link href="/customers/new"              className="btn btn-secondary btn-sm">
            <Plus className="w-3.5 h-3.5" /> Macmiil
          </Link>
          <Link href="/financing/applications/new" className="btn btn-primary btn-sm">
            <Plus className="w-3.5 h-3.5" /> Codsi Cusub
          </Link>
        </div>
      </div>

      {/* ── KPI Strip ── */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {kpis.map(k => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="card-hover group">
              <div className="inline-flex w-9 h-9 rounded-xl items-center justify-center mb-3 flex-shrink-0"
                   style={{ background: `linear-gradient(135deg,${k.grad[0]},${k.grad[1]})` }}>
                <Icon className="w-4 h-4 text-white" />
              </div>
              <p className="stat-num">{k.value}</p>
              <p className="stat-lbl">{k.label}</p>
              <p className={`text-[10px] font-bold mt-1 ${k.up ? 'text-[#27500A]' : 'text-[#A32D2D]'}`}>
                {k.up ? '↑' : '↓'} {k.trend}
              </p>
            </div>
          );
        })}
      </div>

      {/* ── Alert bar: overdue ── */}
      {Number(s.overdue_count) > 0 && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl border border-[#F7C1C1]"
             style={{ background:'#FCEBEB' }}>
          <AlertCircle className="w-4 h-4 text-[#A32D2D] flex-shrink-0" />
          <span className="text-sm font-semibold text-[#501313]">
            ⚠️ {s.overdue_count} installment oo dhaafay — Wadarta: {fc(s.overdue_amount)}
          </span>
          <Link href="/financing/repayments" className="ml-auto text-xs font-bold text-[#A32D2D] hover:underline flex items-center gap-1">
            Arag <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      )}

      {/* ── Charts Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Area chart */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="section-title">Maalgelin vs Ururinta</p>
              <p className="text-xs text-ink-3 mt-0.5">6 bilood ee la soo dhaafay</p>
            </div>
            <div className="flex gap-4 text-[11px] text-ink-3">
              <span className="flex items-center gap-1.5"><span className="inline-block w-3 h-0.5 rounded" style={{background:'#534AB7'}} />Maalgelin</span>
              <span className="flex items-center gap-1.5"><span className="inline-block w-3 h-0.5 rounded" style={{background:'#27A371'}} />Ururinta</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={190}>
            <AreaChart data={trend} margin={{ left: -10 }}>
              <defs>
                <linearGradient id="gD" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#534AB7" stopOpacity={0.18} />
                  <stop offset="95%" stopColor="#534AB7" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gC" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#27A371" stopOpacity={0.18} />
                  <stop offset="95%" stopColor="#27A371" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" tick={{ fontSize:11, fill:'#9DA1B4' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize:10, fill:'#9DA1B4' }} axisLine={false} tickLine={false}
                     tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
              <Tooltip
                contentStyle={{ background:'#1E1B4B', border:'none', borderRadius:'10px', fontSize:12, color:'#F1F3F9' }}
                formatter={(v: any, n: string) => [`$${Number(v).toLocaleString()}`, n === 'disbursed' ? 'Maalgelin' : 'Ururinta']}
              />
              <Area type="monotone" dataKey="disbursed" stroke="#534AB7" strokeWidth={2.5} fill="url(#gD)" dot={false} />
              <Area type="monotone" dataKey="collected"  stroke="#27A371" strokeWidth={2.5} fill="url(#gC)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pie */}
        <div className="card flex flex-col">
          <p className="section-title mb-1">Portfolio Noocyada</p>
          <p className="text-xs text-ink-3 mb-4">Heshiisyada firfircoon</p>
          {pie.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-xs text-ink-4">Xog ma jirto</p>
            </div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={150}>
                <PieChart>
                  <Pie data={pie} cx="50%" cy="50%" outerRadius={65} innerRadius={38}
                       dataKey="amount" paddingAngle={2} strokeWidth={0}>
                    {pie.map((_: any, i: number) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background:'#1E1B4B', border:'none', borderRadius:'10px', fontSize:11, color:'#F1F3F9' }}
                    formatter={(v: any) => [`$${Number(v).toLocaleString()}`, '']}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-3">
                {pie.map((d: any, i: number) => (
                  <div key={d.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                      <span className="text-xs text-ink-2 font-medium">{d.name}</span>
                    </div>
                    <span className="text-xs font-bold text-ink-1">{d.contracts} heshiis</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* ── Bottom Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Quick links */}
        <div className="card">
          <p className="section-title mb-4">Xariiqyada Degdega</p>
          <div className="grid grid-cols-2 gap-2">
            {QUICK.map(q => {
              const Icon = q.icon;
              return (
                <Link key={q.href} href={q.href}
                  className="flex items-center gap-2.5 p-3 rounded-xl transition-all duration-150 hover:scale-[1.02]"
                  style={{ background: q.bg }}>
                  <Icon className="w-4 h-4 flex-shrink-0" style={{ color: q.color }} />
                  <span className="text-xs font-bold" style={{ color: q.color }}>{q.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Recent apps table */}
        <div className="lg:col-span-2 section-card">
          <div className="section-hdr">
            <p className="section-title">Codsiyada Dambe</p>
            <Link href="/financing/applications"
              className="text-xs font-bold flex items-center gap-1 hover:underline"
              style={{ color:'#534AB7' }}>
              Dhammaan <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
          {data.recentApps.length === 0 ? (
            <div className="empty py-12">
              <div className="empty-icon"><FileText className="w-5 h-5 text-ink-3" /></div>
              <p className="empty-title">Codsiyada ma jiraan</p>
              <p className="empty-sub">Codsi cusub ku dar</p>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr>
                  <th className="tbl-th">Macmiil</th>
                  <th className="tbl-th">Alaab</th>
                  <th className="tbl-th text-right">Xad</th>
                  <th className="tbl-th">Taariikhda</th>
                  <th className="tbl-th">Xaalad</th>
                </tr>
              </thead>
              <tbody>
                {data.recentApps.map((a: any) => (
                  <tr key={a.application_no} className="tbl-tr">
                    <td className="tbl-td font-semibold">{a.customer_name}</td>
                    <td className="tbl-td text-ink-3 text-xs">{a.product_name}</td>
                    <td className="tbl-td text-right font-bold">${Number(a.requested_amount).toLocaleString()}</td>
                    <td className="tbl-td text-ink-3 text-xs">{fd(a.application_date)}</td>
                    <td className="tbl-td">
                      <span className={STATUS_BADGE[a.status] || 'badge-gray'}>
                        {STATUS_LBL[a.status] || a.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

    </div>
  );
}
