'use client';
import { useState } from 'react';
import { Settings, Building2, Globe, Bell, Shield, CreditCard, Save, Check } from 'lucide-react';

const TABS = [
  { id:'general',  label:'Guud',         icon: Settings  },
  { id:'branches', label:'Laamaha',      icon: Building2 },
  { id:'currency', label:'Lacagaha',     icon: Globe     },
  { id:'payment',  label:'Lacag Bixin',  icon: CreditCard},
  { id:'sms',      label:'SMS & Ogeysiis',icon: Bell     },
  { id:'security', label:'Amni',         icon: Shield    },
];

export default function SettingsPage() {
  const [tab,   setTab]   = useState('general');
  const [saved, setSaved] = useState(false);
  const showSaved = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="page-title">Dejinta Nidaamka</h1>
        <p className="page-sub">Hagaajinta iyo habayinta nidaamka</p>
      </div>

      <div className="flex gap-5">
        {/* Sidebar tabs */}
        <div className="w-48 flex-shrink-0">
          <div className="card p-2 space-y-0.5">
            {TABS.map(t => {
              const Icon = t.icon;
              return (
                <button key={t.id} onClick={() => setTab(t.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    tab === t.id ? 'text-white shadow-sm' : 'text-ink-3 hover:bg-surface-3 hover:text-ink-1'
                  }`}
                  style={tab === t.id ? { background:'linear-gradient(135deg,#534AB7,#6B5FD3)' } : {}}>
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1">
          {saved && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-xl mb-4 border font-semibold text-sm text-[#27500A] border-[#C0DD97]"
                 style={{ background:'#EAF3DE' }}>
              <Check className="w-4 h-4" /> Isbeddelada waa la kaydiyay!
            </div>
          )}

          {tab === 'general'  && <GeneralSettings onSave={showSaved} />}
          {tab === 'currency' && <CurrencySettings onSave={showSaved} />}
          {tab === 'payment'  && <PaymentSettings  onSave={showSaved} />}
          {tab === 'sms'      && <SmsSettings      onSave={showSaved} />}
          {tab === 'security' && <SecuritySettings onSave={showSaved} />}
          {(tab === 'branches') && (
            <div className="card text-center py-16">
              <div className="text-4xl mb-3">🏗️</div>
              <p className="text-sm font-bold text-ink-2">Qeybtan waa la dhisayaa</p>
              <p className="text-xs text-ink-3 mt-1">Rasmiga ah waa lagu dari doonaa</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function GeneralSettings({ onSave }: { onSave: () => void }) {
  return (
    <div className="card space-y-5">
      <p className="text-xs font-black text-ink-3 uppercase tracking-widest border-b border-border-1 pb-3">Xogta Guud ee Hay'adda</p>
      <div className="grid grid-cols-2 gap-4">
        {[
          { l:"Magaca Hay'adda",    p:'Islamic Microfinance MFI' },
          { l:'Magaca Gaaban',      p:'IMFI' },
          { l:'Cinwaanka',          p:'Muqdisho, Somalia' },
          { l:'Telefoonka',         p:'+252...' },
          { l:'Email',              p:'info@mfi.so' },
          { l:'Websiteка',          p:'www.mfi.so' },
          { l:'Diiwaanka Ganacsiga',p:'REG-...' },
          { l:'Lambarka Canshuuraha',p:'TAX-...' },
        ].map(f => (
          <div key={f.l} className="field">
            <label className="label">{f.l}</label>
            <input className="input" placeholder={f.p} />
          </div>
        ))}
      </div>
      <div className="field">
        <label className="label">Lacagta Aasaasiga (Base Currency)</label>
        <select className="input max-w-xs">
          <option value="USD">USD — US Dollar</option>
          <option value="SOS">SOS — Somali Shilling</option>
        </select>
      </div>
      <div className="divider" />
      <button onClick={onSave} className="btn btn-primary"><Save className="w-4 h-4" /> Kaydso Isbeddelada</button>
    </div>
  );
}

function CurrencySettings({ onSave }: { onSave: () => void }) {
  const currencies = [
    { code:'USD', name:'US Dollar',       symbol:'$',  rate:1.0,   base:true  },
    { code:'SOS', name:'Somali Shilling', symbol:'Sh', rate:571.0, base:false },
    { code:'EUR', name:'Euro',            symbol:'€',  rate:0.92,  base:false },
  ];
  return (
    <div className="card space-y-4">
      <div className="flex items-center justify-between border-b border-border-1 pb-3">
        <p className="text-xs font-black text-ink-3 uppercase tracking-widest">Lacagaha Nidaamka</p>
        <button className="btn btn-primary btn-sm"><Globe className="w-3.5 h-3.5" /> Lacag Cusub</button>
      </div>
      <table className="w-full">
        <thead><tr>
          <th className="tbl-th">Code</th>
          <th className="tbl-th">Magaca</th>
          <th className="tbl-th">Astaan</th>
          <th className="tbl-th text-right">Qiimaha (1 USD)</th>
          <th className="tbl-th">Nooca</th>
        </tr></thead>
        <tbody>
          {currencies.map(c => (
            <tr key={c.code} className="tbl-tr">
              <td className="tbl-td font-mono font-black text-ink-1">{c.code}</td>
              <td className="tbl-td font-medium">{c.name}</td>
              <td className="tbl-td font-black text-lg">{c.symbol}</td>
              <td className="tbl-td text-right">
                {c.base ? <span className="text-ink-3 text-xs">Base Currency</span> : (
                  <input type="number" step="0.001" defaultValue={c.rate}
                    className="input text-right w-28 inline-block" />
                )}
              </td>
              <td className="tbl-td">
                {c.base ? <span className="badge-ok">Aasaasi</span> : <span className="badge-gray">Kale</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <button onClick={onSave} className="btn btn-primary btn-sm"><Save className="w-4 h-4" /> Cusboonaysii</button>
    </div>
  );
}

function PaymentSettings({ onSave }: { onSave: () => void }) {
  const methods = [
    { name:'Cash',          icon:'💵', mobile:false, active:true  },
    { name:'EVC Plus',      icon:'📱', mobile:true,  active:true  },
    { name:'Zaad',          icon:'📱', mobile:true,  active:true  },
    { name:'E-Dahab',       icon:'📱', mobile:true,  active:true  },
    { name:'Bank Transfer', icon:'🏦', mobile:false, active:true  },
    { name:'Cheque',        icon:'📄', mobile:false, active:false },
  ];
  return (
    <div className="card space-y-4">
      <p className="text-xs font-black text-ink-3 uppercase tracking-widest border-b border-border-1 pb-3">Hababka Lacag Bixinta</p>
      <div className="space-y-1">
        {methods.map(m => (
          <div key={m.name} className="flex items-center justify-between py-3.5 border-b border-border-1 last:border-0">
            <div className="flex items-center gap-3">
              <span className="text-xl">{m.icon}</span>
              <div>
                <p className="text-sm font-semibold text-ink-1">{m.name}</p>
                {m.mobile && <p className="text-[10px] text-ink-3">Mobile Money</p>}
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" defaultChecked={m.active} className="sr-only peer" />
              <div className="w-10 h-5 rounded-full transition-all peer-checked:bg-[#534AB7] bg-border-2
                              after:content-[''] after:absolute after:top-0.5 after:left-0.5
                              after:bg-white after:rounded-full after:h-4 after:w-4
                              after:transition-all peer-checked:after:translate-x-5 after:shadow-sm" />
            </label>
          </div>
        ))}
      </div>
      <button onClick={onSave} className="btn btn-primary btn-sm"><Save className="w-4 h-4" /> Kaydso</button>
    </div>
  );
}

function SmsSettings({ onSave }: { onSave: () => void }) {
  return (
    <div className="card space-y-5">
      <p className="text-xs font-black text-ink-3 uppercase tracking-widest border-b border-border-1 pb-3">Dejinta SMS & Ogeysiisyada</p>
      <div className="grid grid-cols-2 gap-4">
        {[
          { l:'SMS API URL',     p:'https://api.sms.so/send' },
          { l:'API Key',         p:'••••••••••••', type:'password' },
          { l:'Sender ID',       p:'MFI' },
          { l:'Taranka SMS',     p:'', select: ['Hormuud','Telesom','Somtel','Somafone'] },
        ].map(f => (
          <div key={f.l} className="field">
            <label className="label">{f.l}</label>
            {f.select ? (
              <select className="input">
                {f.select.map(o => <option key={o}>{o}</option>)}
              </select>
            ) : (
              <input type={f.type || 'text'} className="input" placeholder={f.p} />
            )}
          </div>
        ))}
      </div>
      <div>
        <p className="text-xs font-black text-ink-3 uppercase tracking-widest mb-3">SMS Ogeysiisyada</p>
        <div className="space-y-2">
          {[
            'Codsigu waa la ansixiyay',
            'Lacagta waxay bixinaysa (reminder)',
            'Lacag la bixiyay — confirmation',
            'Heshiis la sameeyay',
            'Akoon la furay',
            'KYC waa la xaqiijiyay',
          ].map(label => (
            <div key={label} className="flex items-center justify-between py-2.5 border-b border-border-1 last:border-0">
              <span className="text-sm text-ink-2 font-medium">{label}</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" defaultChecked className="sr-only peer" />
                <div className="w-10 h-5 rounded-full transition-all peer-checked:bg-[#534AB7] bg-border-2
                                after:content-[''] after:absolute after:top-0.5 after:left-0.5
                                after:bg-white after:rounded-full after:h-4 after:w-4
                                after:transition-all peer-checked:after:translate-x-5 after:shadow-sm" />
              </label>
            </div>
          ))}
        </div>
      </div>
      <button onClick={onSave} className="btn btn-primary btn-sm"><Save className="w-4 h-4" /> Kaydso</button>
    </div>
  );
}

function SecuritySettings({ onSave }: { onSave: () => void }) {
  return (
    <div className="card space-y-5">
      <p className="text-xs font-black text-ink-3 uppercase tracking-widest border-b border-border-1 pb-3">Dejinta Amniga</p>
      <div className="space-y-4">
        {[
          { l:'Session Timeout (Daqiiqo)', v:'480', type:'number' },
          { l:'Max Login Attempts',        v:'5',   type:'number' },
          { l:'Password Min Length',       v:'8',   type:'number' },
        ].map(f => (
          <div key={f.l} className="field max-w-xs">
            <label className="label">{f.l}</label>
            <input type={f.type} className="input" defaultValue={f.v} />
          </div>
        ))}
        <div className="space-y-2">
          {[
            'Require uppercase letters',
            'Require numbers in password',
            'Require special characters',
            'Two-factor authentication',
            'Log all user actions',
          ].map(label => (
            <div key={label} className="flex items-center justify-between py-2.5 border-b border-border-1 last:border-0">
              <span className="text-sm text-ink-2 font-medium">{label}</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" defaultChecked className="sr-only peer" />
                <div className="w-10 h-5 rounded-full transition-all peer-checked:bg-[#534AB7] bg-border-2
                                after:content-[''] after:absolute after:top-0.5 after:left-0.5
                                after:bg-white after:rounded-full after:h-4 after:w-4
                                after:transition-all peer-checked:after:translate-x-5 after:shadow-sm" />
              </label>
            </div>
          ))}
        </div>
      </div>
      <button onClick={onSave} className="btn btn-primary btn-sm"><Save className="w-4 h-4" /> Kaydso</button>
    </div>
  );
}
