'use client';
import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Landmark, Eye, EyeOff, Loader2, ArrowRight } from 'lucide-react';

const DEMO_USERS = [
  { username:'admin',         password:'Admin@1234', role:'Administrator',   color:'#534AB7' },
  { username:'ahmed.manager', password:'Admin@1234', role:'Branch Manager',  color:'#0C447C' },
  { username:'faadumo.co',    password:'Admin@1234', role:'Credit Officer',  color:'#27500A' },
  { username:'axmed.teller',  password:'Admin@1234', role:'Teller',          color:'#633806' },
];

const FEATURES = [
  { num:'28', lbl:'Modules' },
  { num:'4',  lbl:'Laamaha' },
  { num:'∞',  lbl:'Macaamiisha' },
  { num:'24/7', lbl:'Online' },
];

export default function LoginPage() {
  const [form,   setForm]   = useState({ username:'', password:'' });
  const [error,  setError]  = useState('');
  const [loading,setLoading]= useState(false);
  const [showPw, setShowPw] = useState(false);
  const router = useRouter();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError('');
    const res = await signIn('credentials', { ...form, redirect: false });
    if (res?.ok) { router.push('/dashboard'); }
    else { setError('Username ama password khaldan. Isku day mar kale.'); setLoading(false); }
  };

  return (
    <div className="min-h-screen flex" style={{ background:'#07080F' }}>

      {/* ── Left brand panel ── */}
      <div className="hidden lg:flex flex-col w-[520px] flex-shrink-0 relative overflow-hidden"
           style={{ background:'linear-gradient(160deg,#1A1640 0%,#0D0F1A 60%,#07080F 100%)' }}>

        {/* Grid lines decoration */}
        <div className="absolute inset-0 opacity-[0.04]"
             style={{ backgroundImage:'linear-gradient(#FFF 1px,transparent 1px),linear-gradient(90deg,#FFF 1px,transparent 1px)', backgroundSize:'48px 48px' }} />

        {/* Glow orb */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full blur-3xl opacity-20"
             style={{ background:'radial-gradient(circle,#534AB7,transparent)' }} />

        <div className="relative z-10 flex flex-col h-full p-12">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-16">
            <div className="w-11 h-11 rounded-2xl flex items-center justify-center"
                 style={{ background:'linear-gradient(135deg,#534AB7,#8F83E2)', boxShadow:'0 0 24px rgba(83,74,183,0.5)' }}>
              <Landmark className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-white font-black text-lg">Islamic MFI CBS</p>
              <p className="text-[11px] font-medium" style={{ color:'#4A4D6B' }}>Core Banking System v2.0</p>
            </div>
          </div>

          {/* Headline */}
          <div className="flex-1">
            <h1 className="text-5xl font-black leading-[1.1] mb-5">
              <span className="text-white">Nidaamka</span><br />
              <span style={{ background:'linear-gradient(90deg,#8F83E2,#CEC7F6)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
                Maaliyadda
              </span><br />
              <span className="text-white">Islaamiga</span>
            </h1>
            <p className="text-sm font-medium leading-relaxed" style={{ color:'#6B6F85' }}>
              Maamulidda xididdada maaliyadeed, macaamiisha,
              maalgelinta — oo dhan hal nidaam ah oo ku habboon
              hey'adaha maaliyadda Islaamiga.
            </p>

            {/* Stats */}
            <div className="grid grid-cols-4 gap-3 mt-10">
              {FEATURES.map(f => (
                <div key={f.num} className="text-center py-4 rounded-2xl border"
                     style={{ background:'rgba(255,255,255,0.03)', borderColor:'rgba(255,255,255,0.07)' }}>
                  <p className="text-2xl font-black text-white">{f.num}</p>
                  <p className="text-[10px] font-semibold mt-1" style={{ color:'#4A4D6B' }}>{f.lbl}</p>
                </div>
              ))}
            </div>

            {/* Product badges */}
            <div className="flex flex-wrap gap-2 mt-8">
              {['Murabaha','Musharaka','Ijara','Qard Hasan','Mudaraba'].map(b => (
                <span key={b} className="px-3 py-1 rounded-full text-[11px] font-bold"
                      style={{ background:'rgba(83,74,183,0.2)', color:'#AFA9EC', border:'1px solid rgba(83,74,183,0.3)' }}>
                  {b}
                </span>
              ))}
            </div>
          </div>

          <p className="text-[11px] font-medium" style={{ color:'#2A2D3A' }}>
            © {new Date().getFullYear()} Islamic MFI CBS — All rights reserved
          </p>
        </div>
      </div>

      {/* ── Right form panel ── */}
      <div className="flex-1 flex items-center justify-center p-8"
           style={{ background:'#F8F9FC' }}>
        <div className="w-full max-w-[380px]">

          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                 style={{ background:'linear-gradient(135deg,#534AB7,#8F83E2)' }}>
              <Landmark className="w-4 h-4 text-white" />
            </div>
            <p className="font-black text-ink-1">Islamic MFI CBS</p>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-black text-ink-1">Ku soo dhawoow 👋</h2>
            <p className="text-sm text-ink-3 mt-1.5">Gal akoonkaaga si aad u bilowdo</p>
          </div>

          {error && (
            <div className="flex items-start gap-2.5 rounded-xl p-4 text-sm font-semibold mb-5 border"
                 style={{ background:'#FCEBEB', borderColor:'#F7C1C1', color:'#501313' }}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            <div className="field">
              <label className="label">Magaca Isticmaalaha</label>
              <input type="text" className="input text-base" placeholder="username" required
                     autoComplete="username"
                     value={form.username}
                     onChange={e => setForm(p => ({...p, username:e.target.value}))} />
            </div>

            <div className="field">
              <div className="flex items-center justify-between mb-1.5">
                <label className="label mb-0">Sirta (Password)</label>
              </div>
              <div className="relative">
                <input type={showPw ? 'text' : 'password'} className="input text-base pr-10"
                       placeholder="••••••••" required autoComplete="current-password"
                       value={form.password}
                       onChange={e => setForm(p => ({...p, password:e.target.value}))} />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-4 hover:text-ink-2 transition-colors">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full btn btn-primary py-3 text-base rounded-xl mt-2"
              style={{ background: loading ? '#8F83E2' : 'linear-gradient(135deg,#534AB7,#6B5FD3)' }}>
              {loading
                ? <><Loader2 className="w-4 h-4 animate-spin" /> Geleynayo...</>
                : <> Gal Nidaamka <ArrowRight className="w-4 h-4" /></>}
            </button>
          </form>

          {/* Demo credentials */}
          <div className="mt-6 rounded-2xl border border-border-1 bg-white overflow-hidden shadow-xs">
            <div className="px-4 py-2.5 border-b border-border-1 bg-surface-2">
              <p className="text-[10px] font-black uppercase tracking-widest text-ink-4">Demo Accounts</p>
            </div>
            <div className="divide-y divide-border-1">
              {DEMO_USERS.map(u => (
                <button key={u.username} type="button"
                  onClick={() => setForm({ username:u.username, password:u.password })}
                  className="w-full flex items-center justify-between px-4 py-3
                             hover:bg-surface-2 transition-colors text-left group">
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                         style={{ background: u.color }}>
                      {u.username[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-ink-1">{u.username}</p>
                      <p className="text-[10px] text-ink-3">{u.role}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-opacity"
                        style={{ color: u.color }}>
                    Isticmaal →
                  </span>
                </button>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
