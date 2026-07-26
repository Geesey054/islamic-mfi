'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft, Phone, Mail, MapPin, Edit3, Save, X,
  FileText, PiggyBank, TrendingUp, CheckCircle, XCircle, Clock,
  User, Briefcase, Shield
} from 'lucide-react';

function fc(n: number) { return '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2 }); }
function fd(d: string) { return d ? new Date(d).toLocaleDateString('en-GB') : '—'; }

const KYC_BADGE: Record<string, string> = { pending:'badge-warn', verified:'badge-ok', rejected:'badge-err' };
const KYC_LBL:   Record<string, string> = { pending:'Sugaya',     verified:'Xaqiijisan', rejected:'La diiday' };
const CONTRACT_STATUS: Record<string, string> = { active:'badge-ok', completed:'badge-gray', defaulted:'badge-err' };

function KvRow({ k, v }: { k: string; v: any }) {
  return (
    <div className="kv-row">
      <span className="kv-key">{k}</span>
      <span className="kv-val">{v || '—'}</span>
    </div>
  );
}

export default function CustomerDetailPage() {
  const { id }    = useParams();
  const router    = useRouter();
  const [data,    setData]    = useState<any>(null);
  const [editing, setEditing] = useState(false);
  const [form,    setForm]    = useState<any>({});
  const [saving,  setSaving]  = useState(false);
  const [kycBusy, setKycBusy] = useState(false);
  const [msg,     setMsg]     = useState('');

  const load = async () => {
    try {
      const [r1, r2, r3] = await Promise.all([
        fetch(`/api/customers/${id}`).then(r => r.json()),
        fetch(`/api/savings?customer_id=${id}`).then(r => r.json()).catch(() => ({ data: [] })),
        fetch(`/api/financing/contracts?customer_id=${id}`).then(r => r.json()).catch(() => ({ data: [] })),
      ]);
      setData({ customer: r1.data, accounts: r2.data || [], contracts: r3.data || [] });
      setForm(r1.data || {});
    } catch (e: any) { setMsg('❌ ' + e.message); }
  };

  useEffect(() => { load(); }, [id]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/customers/${id}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      setMsg('✅ Waa la cusboonaysiiyay'); setEditing(false); load();
    } catch (e: any) { setMsg('❌ ' + e.message); }
    finally { setSaving(false); setTimeout(() => setMsg(''), 3000); }
  };

  const setKyc = async (status: string) => {
    setKycBusy(true);
    await fetch(`/api/customers/${id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kyc_status: status }),
    });
    setMsg(status === 'verified' ? '✅ KYC la xaqiijiyay' : '❌ KYC la diiday');
    load(); setKycBusy(false); setTimeout(() => setMsg(''), 3000);
  };

  if (!data) return (
    <div className="space-y-4 animate-pulse max-w-5xl">
      <div className="skeleton h-8 w-48 rounded" />
      <div className="grid grid-cols-3 gap-4">
        {[...Array(3)].map((_,i) => <div key={i} className="card h-48"><div className="skeleton h-full rounded" /></div>)}
      </div>
    </div>
  );

  const c = data.customer;
  const set = (k: string, v: string) => setForm((p: any) => ({ ...p, [k]: v }));

  return (
    <div className="space-y-5 max-w-5xl">

      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/customers"
          className="w-9 h-9 flex items-center justify-center rounded-lg border border-border-1 bg-white hover:bg-surface-3 shadow-xs transition-colors">
          <ArrowLeft className="w-4 h-4 text-ink-2" />
        </Link>
        <div className="flex-1">
          <h1 className="page-title">{c.first_name} {c.last_name}</h1>
          <p className="page-sub font-mono">{c.customer_no}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className={KYC_BADGE[c.kyc_status] || 'badge-gray'}>{KYC_LBL[c.kyc_status] || c.kyc_status}</span>
          {c.kyc_status === 'pending' && (
            <>
              <button disabled={kycBusy} onClick={() => setKyc('verified')}
                className="btn btn-sm text-white shadow-sm"
                style={{ background:'linear-gradient(135deg,#27500A,#3A7D10)' }}>
                <CheckCircle className="w-3 h-3" /> Xaqiiji KYC
              </button>
              <button disabled={kycBusy} onClick={() => setKyc('rejected')}
                className="btn btn-sm btn-danger">
                <XCircle className="w-3 h-3" /> Diid
              </button>
            </>
          )}
          {!editing ? (
            <button onClick={() => setEditing(true)} className="btn btn-secondary btn-sm">
              <Edit3 className="w-3 h-3" /> Wax ka Bedel
            </button>
          ) : (
            <>
              <button disabled={saving} onClick={handleSave} className="btn btn-primary btn-sm">
                <Save className="w-3 h-3" /> {saving ? 'Kaydaynayaa...' : 'Kaydso'}
              </button>
              <button onClick={() => { setEditing(false); setForm(c); }} className="btn btn-secondary btn-sm">
                <X className="w-3 h-3" />
              </button>
            </>
          )}
        </div>
      </div>

      {msg && (
        <div className={`rounded-xl px-4 py-3 text-sm font-semibold border ${msg.startsWith('✅') ? 'text-[#27500A] border-[#C0DD97]' : 'text-[#501313] border-[#F7C1C1]'}`}
             style={{ background: msg.startsWith('✅') ? '#EAF3DE' : '#FCEBEB' }}>
          {msg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Left column */}
        <div className="space-y-4">
          {/* Profile card */}
          <div className="card text-center">
            <div className="avatar w-16 h-16 text-xl mx-auto mb-3">
              {c.first_name?.[0]}{c.last_name?.[0]}
            </div>
            <h2 className="font-bold text-ink-1">{c.first_name} {c.last_name}</h2>
            <p className="text-xs text-ink-3 mt-0.5">{c.customer_type?.toUpperCase()} — {c.branch_name || '—'}</p>
            <div className="divider" />
            <div className="space-y-2 text-left">
              {c.phone && <div className="flex items-center gap-2 text-sm text-ink-2"><Phone className="w-3.5 h-3.5 text-ink-4" />{c.phone}</div>}
              {c.email && <div className="flex items-center gap-2 text-sm text-ink-2"><Mail className="w-3.5 h-3.5 text-ink-4" />{c.email}</div>}
              {c.city  && <div className="flex items-center gap-2 text-sm text-ink-2"><MapPin className="w-3.5 h-3.5 text-ink-4" />{c.city}{c.district ? `, ${c.district}` : ''}</div>}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="card-sm text-center">
              <p className="text-xl font-bold text-ink-1">{data.accounts.length}</p>
              <p className="text-xs text-ink-3 mt-0.5">Akoono</p>
            </div>
            <div className="card-sm text-center">
              <p className="text-xl font-bold text-ink-1">{data.contracts.length}</p>
              <p className="text-xs text-ink-3 mt-0.5">Heshiisyo</p>
            </div>
            <div className="card-sm text-center col-span-2">
              <p className="text-lg font-bold" style={{ color:'#534AB7' }}>
                {fc(data.accounts.reduce((a: number, acc: any) => a + Number(acc.balance || 0), 0))}
              </p>
              <p className="text-xs text-ink-3 mt-0.5">Wadarta Kaydka</p>
            </div>
          </div>

          {/* Info / Edit */}
          <div className="card">
            <div className="flex items-center gap-2 mb-3">
              <User className="w-3.5 h-3.5 text-ink-4" />
              <p className="text-xs font-bold text-ink-2 uppercase tracking-widest">Macluumaad</p>
            </div>
            {!editing ? (
              <div>
                <KvRow k="Jinsiga"    v={c.gender === 'male' ? 'Wiil' : 'Gabar'} />
                <KvRow k="Dhalashada" v={fd(c.date_of_birth)} />
                <KvRow k="ID Qaranka" v={c.national_id} />
                <KvRow k="Shaqada"    v={c.occupation} />
                <KvRow k="Dakhliga"   v={c.monthly_income ? fc(c.monthly_income) + '/bil' : null} />
                <KvRow k="La diiwaangeliyay" v={fd(c.created_at)} />
              </div>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div><label className="label">Magaca 1aad</label><input className="input" value={form.first_name || ''} onChange={e => set('first_name', e.target.value)} /></div>
                  <div><label className="label">Magaca Dambe</label><input className="input" value={form.last_name || ''} onChange={e => set('last_name', e.target.value)} /></div>
                </div>
                <div><label className="label">Telefoon</label><input className="input" value={form.phone || ''} onChange={e => set('phone', e.target.value)} /></div>
                <div><label className="label">Email</label><input className="input" value={form.email || ''} onChange={e => set('email', e.target.value)} /></div>
                <div><label className="label">Magaalada</label><input className="input" value={form.city || ''} onChange={e => set('city', e.target.value)} /></div>
                <div><label className="label">Shaqada</label><input className="input" value={form.occupation || ''} onChange={e => set('occupation', e.target.value)} /></div>
                <div><label className="label">Dakhliga/Bil ($)</label><input type="number" className="input" value={form.monthly_income || ''} onChange={e => set('monthly_income', e.target.value)} /></div>
              </div>
            )}
          </div>
        </div>

        {/* Right: 2 cols */}
        <div className="lg:col-span-2 space-y-4">
          {/* Savings */}
          <div className="section-card">
            <div className="section-hdr">
              <div className="flex items-center gap-2">
                <PiggyBank className="w-4 h-4" style={{ color:'#534AB7' }} />
                <p className="section-title">Akoonnada Kaydka</p>
              </div>
              <Link href={`/savings/new?customer_id=${id}`} className="btn btn-primary btn-sm">+ Akoonta</Link>
            </div>
            {data.accounts.length === 0 ? (
              <div className="empty py-8">
                <div className="empty-icon"><PiggyBank className="w-5 h-5 text-ink-3" /></div>
                <p className="empty-title">Akoono ma jiraan</p>
              </div>
            ) : (
              <table className="w-full">
                <thead><tr>
                  <th className="tbl-th">Account No</th>
                  <th className="tbl-th">Nooc</th>
                  <th className="tbl-th">Xaalad</th>
                  <th className="tbl-th text-right">Joogitaan</th>
                </tr></thead>
                <tbody>
                  {data.accounts.map((a: any) => (
                    <tr key={a.account_id} className="tbl-tr">
                      <td className="tbl-td font-mono text-xs font-bold">{a.account_no}</td>
                      <td className="tbl-td text-xs text-ink-3">{a.account_name}</td>
                      <td className="tbl-td"><span className={a.status === 'active' ? 'badge-ok' : 'badge-gray'}>{a.status === 'active' ? 'Firfircoon' : a.status}</span></td>
                      <td className="tbl-td text-right font-bold" style={{ color:'#534AB7' }}>{fc(a.balance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Contracts */}
          <div className="section-card">
            <div className="section-hdr">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4" style={{ color:'#534AB7' }} />
                <p className="section-title">Heshiisyada Maalgelin</p>
              </div>
              <Link href={`/financing/applications/new?customer_id=${id}`} className="btn btn-primary btn-sm">+ Codsi</Link>
            </div>
            {data.contracts.length === 0 ? (
              <div className="empty py-8">
                <div className="empty-icon"><TrendingUp className="w-5 h-5 text-ink-3" /></div>
                <p className="empty-title">Heshiisyo ma jiraan</p>
              </div>
            ) : (
              <table className="w-full">
                <thead><tr>
                  <th className="tbl-th">Contract No</th>
                  <th className="tbl-th">Alaab</th>
                  <th className="tbl-th text-right">Ansixan</th>
                  <th className="tbl-th text-right">Hadhay</th>
                  <th className="tbl-th">Xaalad</th>
                  <th className="tbl-th" />
                </tr></thead>
                <tbody>
                  {data.contracts.map((fc_: any) => (
                    <tr key={fc_.contract_id} className="tbl-tr">
                      <td className="tbl-td font-mono text-xs font-bold">{fc_.contract_no}</td>
                      <td className="tbl-td text-xs text-ink-3">{fc_.product_name}</td>
                      <td className="tbl-td text-right">{fc(fc_.approved_amount)}</td>
                      <td className="tbl-td text-right font-bold text-[#B45309]">{fc(fc_.outstanding)}</td>
                      <td className="tbl-td">
                        <span className={CONTRACT_STATUS[fc_.status] || 'badge-gray'}>
                          {fc_.status === 'active' ? 'Firfircoon' : fc_.status === 'completed' ? 'Dhammaystay' : fc_.status}
                        </span>
                      </td>
                      <td className="tbl-td">
                        <Link href={`/financing/contracts/${fc_.contract_id}`}
                          className="text-xs font-bold hover:underline" style={{ color:'#534AB7' }}>Fur →</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
