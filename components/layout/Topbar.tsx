'use client';
import { signOut } from 'next-auth/react';
import Link from 'next/link';
import { Bell, Search, LogOut, ChevronDown, Settings, User } from 'lucide-react';
import { useState } from 'react';

export default function Topbar({ user }: { user: any }) {
  const [open,    setOpen]    = useState(false);
  const [notifOn, setNotifOn] = useState(true);
  const name     = user?.name    || 'User';
  const role     = (user as any)?.role || 'User';
  const initials = name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0,2);

  return (
    <header className="bg-white border-b border-border-1 h-14 flex items-center px-6 gap-4 flex-shrink-0"
            style={{ boxShadow:'0 1px 0 #E2E5F0' }}>

      {/* Search */}
      <label className="flex items-center gap-2.5 bg-surface-2 border border-border-1 rounded-xl
                        px-3.5 py-2 flex-1 max-w-md cursor-text
                        focus-within:border-brand-300 focus-within:ring-2 transition-all"
             style={{ '--tw-ring-color':'rgba(83,74,183,0.15)' } as any}>
        <Search className="w-3.5 h-3.5 text-ink-4 flex-shrink-0" />
        <input type="text" placeholder="Raadi macmiil, heshiis, codsi..."
               className="bg-transparent text-sm flex-1 outline-none text-ink-1 placeholder:text-ink-4 min-w-0" />
        <kbd className="hidden md:inline-flex items-center gap-0.5 text-[10px] text-ink-4
                        bg-white border border-border-1 rounded px-1.5 py-0.5 font-mono flex-shrink-0">
          Ctrl K
        </kbd>
      </label>

      <div className="flex items-center gap-2 ml-auto">

        {/* Notifications */}
        <button onClick={() => setNotifOn(false)}
          className="relative w-9 h-9 flex items-center justify-center rounded-xl
                     hover:bg-surface-3 transition-colors">
          <Bell className="w-4 h-4 text-ink-3" />
          {notifOn && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full ring-2 ring-white"
                  style={{ background:'#E11D48' }} />
          )}
        </button>

        {/* Divider */}
        <div className="w-px h-5 bg-border-1" />

        {/* User */}
        <div className="relative">
          <button onClick={() => setOpen(!open)}
            className="flex items-center gap-2.5 pl-1 pr-2.5 py-1.5 rounded-xl
                       hover:bg-surface-3 transition-colors">
            <div className="avatar w-7 h-7 text-xs">{initials}</div>
            <div className="hidden md:block text-left">
              <p className="text-sm font-bold text-ink-1 leading-tight">{name}</p>
              <p className="text-[10px] text-ink-3 font-medium">{role}</p>
            </div>
            <ChevronDown className={`w-3.5 h-3.5 text-ink-4 transition-transform ${open ? 'rotate-180' : ''}`} />
          </button>

          {open && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
              <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-border-1
                              rounded-2xl shadow-lg z-50 py-1.5 overflow-hidden">
                <div className="px-4 py-3 border-b border-border-1">
                  <p className="text-sm font-bold text-ink-1">{name}</p>
                  <p className="text-xs text-ink-3 mt-0.5">{user?.email}</p>
                  <span className="badge-brand mt-2 inline-flex">{role}</span>
                </div>
                <div className="py-1">
                  <button className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm
                                     text-ink-2 hover:bg-surface-2 transition-colors">
                    <User className="w-4 h-4 text-ink-4" /> Profile-kayga
                  </button>
                  <Link href="/settings"
                    className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm
                               text-ink-2 hover:bg-surface-2 transition-colors"
                    onClick={() => setOpen(false)}>
                    <Settings className="w-4 h-4 text-ink-4" /> Dejinta
                  </Link>
                </div>
                <div className="border-t border-border-1 py-1">
                  <button onClick={() => signOut({ callbackUrl:'/login' })}
                    className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm
                               font-semibold text-[#A32D2D] hover:bg-[#FCEBEB] transition-colors">
                    <LogOut className="w-4 h-4" /> Ka bax nidaamka
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
