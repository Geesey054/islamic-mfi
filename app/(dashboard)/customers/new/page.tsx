'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, User, MapPin, Briefcase } from 'lucide-react';
import Link from 'next/link';

const initialForm = {
  first_name: '', last_name: '', gender: 'male', date_of_birth: '',
  phone: '', phone_alt: '', email: '', national_id: '',
  address: '', city: '', district: '',
  customer_type: 'individual', occupation: '', monthly_income: '',
  branch_id: '1',
};

export default function NewCustomerPage() {
  const [form,   setForm]   = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [error,  setError]  = useState('');
  const router = useRouter();
  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      const res = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Khalad ayaa dhacay');
      router.push(`/customers/${data.data.customer_id}`);
    } catch (err: any) { setError(err.message); setSaving(false); }
  };

  const Section = ({ icon: Icon, title, children }: any) => (
    <div className="card space-y-4">
      <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
        <div className="w-8 h-8 rounded-xl bg-primary-50 flex items-center justify-center">
          <Icon className="w-4 h-4 text-primary-600" />
        </div>
        <h2 className="text-sm font-bold text-slate-800">{title}</h2>
      </div>
      {children}
    </div>
  );

  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/customers" className="w-9 h-9 flex items-center justify-center rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors">
          <ArrowLeft className="w-4 h-4 text-slate-600" />
        </Link>
        <div>
          <h1 className="page-title">Macmiil Cusub Diwaan Geli</h1>
          <p className="page-subtitle">Buuxi macluumaadka macmiilka</p>
        </div>
      </div>

      {error && (
        <div className="bg-danger-50 border border-danger-100 text-danger-700 rounded-2xl p-4 text-sm mb-5 flex items-start gap-2">
          ⚠️ {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <Section icon={User} title="Macluumaadka Shakhsiga">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="label">Magaca Kowaad *</label><input required className="input" value={form.first_name} onChange={e => set('first_name', e.target.value)} placeholder="Magaca kowaad" /></div>
            <div><label className="label">Magaca Dambe *</label><input required className="input" value={form.last_name} onChange={e => set('last_name', e.target.value)} placeholder="Magaca dambe" /></div>
            <div>
              <label className="label">Jinsiga *</label>
              <select className="input" value={form.gender} onChange={e => set('gender', e.target.value)}>
                <option value="male">Wiil</option>
                <option value="female">Gabar</option>
              </select>
            </div>
            <div><label className="label">Taariikhda Dhalashada</label><input type="date" className="input" value={form.date_of_birth} onChange={e => set('date_of_birth', e.target.value)} /></div>
            <div><label className="label">Telefoon *</label><input required className="input" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+252611000000" /></div>
            <div><label className="label">Telefoon Kale</label><input className="input" value={form.phone_alt} onChange={e => set('phone_alt', e.target.value)} placeholder="+252611000000" /></div>
            <div><label className="label">Email</label><input type="email" className="input" value={form.email} onChange={e => set('email', e.target.value)} placeholder="email@example.com" /></div>
            <div><label className="label">Diiwaanka Qaranka</label><input className="input" value={form.national_id} onChange={e => set('national_id', e.target.value)} placeholder="ID number" /></div>
          </div>
        </Section>

        <Section icon={MapPin} title="Cinwaanka">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div><label className="label">Magaalada</label><input className="input" value={form.city} onChange={e => set('city', e.target.value)} placeholder="Muqdisho" /></div>
            <div><label className="label">Degmada</label><input className="input" value={form.district} onChange={e => set('district', e.target.value)} placeholder="Hodan" /></div>
            <div><label className="label">Cinwaanka</label><input className="input" value={form.address} onChange={e => set('address', e.target.value)} placeholder="Xaafadda..." /></div>
          </div>
        </Section>

        <Section icon={Briefcase} title="Macluumaadka Dhaqaalaha">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="label">Nooca Macmiilka</label>
              <select className="input" value={form.customer_type} onChange={e => set('customer_type', e.target.value)}>
                <option value="individual">Shakhsi</option>
                <option value="group">Koox</option>
                <option value="sme">Ganacsiga Yar</option>
                <option value="corporate">Shirkad</option>
              </select>
            </div>
            <div><label className="label">Shaqada</label><input className="input" value={form.occupation} onChange={e => set('occupation', e.target.value)} placeholder="Ganacsi, Beeraley..." /></div>
            <div><label className="label">Dakhliga Bishii ($)</label><input type="number" className="input" value={form.monthly_income} onChange={e => set('monthly_income', e.target.value)} placeholder="0.00" /></div>
          </div>
        </Section>

        <div className="flex items-center gap-3">
          <button type="submit" disabled={saving} className="btn-primary">
            <Save className="w-4 h-4" />
            {saving ? 'La kaydaynayaa...' : 'Diwaan Geli Macmiilka'}
          </button>
          <Link href="/customers" className="btn-secondary">Jooji</Link>
        </div>
      </form>
    </div>
  );
}
