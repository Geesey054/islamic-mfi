'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Building2, Users, UsersRound, PiggyBank,
  TrendingUp, Package, FileText, CheckSquare, FileSignature,
  Calendar, BookOpen, BarChart3, Shield, Settings,
  AlertTriangle, Smartphone, Star, Landmark
} from 'lucide-react';

const NAV = [
  { section: 'Guud', items: [
    { href: '/dashboard',  label: 'Dashboard',     icon: LayoutDashboard },
    { href: '/branches',   label: 'Laamaha',       icon: Building2 },
    { href: '/customers',  label: 'Macaamiisha',   icon: Users },
    { href: '/groups',     label: 'Kooxaha',       icon: UsersRound },
  ]},
  { section: 'Maalgelin', items: [
    { href: '/financing',              label: 'Alaabta',       icon: Package },
    { href: '/financing/applications', label: 'Codsiyada',     icon: FileText },
    { href: '/financing/approvals',    label: 'Ansixinta',     icon: CheckSquare },
    { href: '/financing/contracts',    label: 'Heshiisyada',   icon: FileSignature },
    { href: '/financing/repayments',   label: 'Dib-u-bixinta', icon: Calendar },
  ]},
  { section: 'Maaliyadda', items: [
    { href: '/savings',      label: 'Kaydka',       icon: PiggyBank },
    { href: '/shares',       label: 'Saamiyada',    icon: Star },
    { href: '/accounting',   label: 'GL Xisaabaad', icon: BookOpen },
    { href: '/mobile-money', label: 'Mobile Money', icon: Smartphone },
  ]},
  { section: 'Nidaam', items: [
    { href: '/risk',     label: 'Khataraha',    icon: AlertTriangle },
    { href: '/users',    label: 'Isticmaalaha', icon: Shield },
    { href: '/reports',  label: 'Warbixinnada', icon: BarChart3 },
    { href: '/settings', label: 'Dejinta',      icon: Settings },
  ]},
];

export default function Sidebar() {
  const path = usePathname();
  const active = (href: string) =>
    href === '/dashboard'
      ? path === '/dashboard'
      : href === '/financing'
        ? path === '/financing'
        : path.startsWith(href);

  return (
    <aside className="w-60 flex-shrink-0 flex flex-col overflow-hidden"
           style={{ background:'#0D0F1A' }}>

      {/* Logo */}
      <div className="px-4 py-5 border-b" style={{ borderColor:'rgba(255,255,255,0.07)' }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg"
               style={{ background:'linear-gradient(135deg,#534AB7,#8F83E2)' }}>
            <Landmark className="w-4.5 h-4.5 text-white" />
          </div>
          <div>
            <p className="text-[13px] font-bold text-white leading-tight">Islamic MFI</p>
            <p className="text-[10px] font-medium" style={{ color:'#4A4D6B' }}>Core Banking v2.0</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-2 space-y-0">
        {NAV.map(sec => (
          <div key={sec.section} className="mb-1">
            <p className="nav-label">{sec.section}</p>
            {sec.items.map(item => {
              const Icon = item.icon;
              const on   = active(item.href);
              return (
                <Link key={item.href} href={item.href}
                  className={`nav-item ${on ? 'active' : ''}`}>
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span className="flex-1 text-sm">{item.label}</span>
                  {on && <span className="w-1.5 h-1.5 rounded-full bg-white/50 flex-shrink-0" />}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-4 py-3 border-t flex items-center gap-2"
           style={{ borderColor:'rgba(255,255,255,0.07)' }}>
        <span className="w-2 h-2 rounded-full bg-emerald-400 flex-shrink-0"
              style={{ boxShadow:'0 0 6px #34D399' }} />
        <p className="text-[10px] font-semibold" style={{ color:'#3A3D52' }}>
          Nidaamka Firfircoon
        </p>
      </div>
    </aside>
  );
}
