'use client';
import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save, Info } from 'lucide-react';

export default function NewApplicationPage() {
  const router = useRouter();
  const sp     = useSearchParams();
  const [customers, setCustomers] = useState<any[]>([]);
  const [products,  setProducts]  = useState<any[]>([]);
  const [saving,    setSaving]    = useState(false);
  const [error,     setError]     = useState('');
  const [form, setForm] = useState({
    customer_id:      sp.get('customer_id') || '',
    product_id:       '',
    requested_amount: '',
    requested_term:   '12',
    purpose:          '',
    purpose_category: '',
    business_type:    '',
    repayment_source: '',
  });
  const set = (k: string, v: string) => setForm(p => ({...p, [k]: v}));

  useEffect(() => {
    Promise.all([
      fetch('/api/customers?limit=200').then(r=>r.json()),
      fetch('/api/financing/products').then(r=>r.json()),
    ]).then(([c, p]) => { setCustomers(c.data||[]); setProducts(p.data||[]); });
  }, []);

  const prod = products.find((p: any) => String(p.product_id) === form.product_id);
  const amt  = parseFloat(form.requested_amount) || 0;
  const term = parseInt(form.requested_term) || 0;
  const profit    = prod ? (amt * prod.profit_rate * term) / (12 * 100) : 0;
  const total     = amt + profit;
  const installment = term > 0 ? total / term : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      const res = await fetch('/api/financing/applications', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Khalad');
      router.push(`/financing/applications/${d.data.application_id}`);
    } catch (e: any) { setError(e.message); setSaving(false); }
  };

  const Section = ({ title, children }: any) => (
    <div className="card space-y-4">
      <p className="text-xs font-black text-ink-3 uppercase tracking-widest border-b border-border-1 pb-3">{title}</p>
      {children}
    </div>
  );

  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/financing/applications"
          className="w-9 h-9 flex items-center justify-center rounded-lg border border-border-1 bg-white hover:bg-surface-3 shadow-xs">
          <ArrowLeft className="w-4 h-4 text-ink-2" />
        </Link>
        <div>
          <h1 className="page-title">Codsi Cusub — Maalgelin</h1>
          <p className="page-sub">Buuxi macluumaadka codsiga</p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl px-4 py-3 text-sm font-semibold border mb-5"
             style={{ background:'#FCEBEB', borderColor:'#F7C1C1', color:'#501313' }}>⚠️ {error}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <Section title="Macmiilka & Alaabta">
          <div className="field">
            <label className="label">Macmiilka *</label>
            <select required className="input" value={form.customer_id} onChange={e => set('customer_id', e.target.value)}>
              <option value="">— Dooro Macmiilka —</option>
              {customers.map((c: any) => (
                <option key={c.customer_id} value={c.customer_id}>
                  {c.first_name} {c.last_name} — {c.customer_no} ({c.phone})
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="label">Alaabta Maalgelin *</label>
            <select required className="input" value={form.product_id} onChange={e => set('product_id', e.target.value)}>
              <option value="">— Dooro Alaabta —</option>
              {products.map((p: any) => (
                <option key={p.product_id} value={p.product_id}>
                  {p.product_name} — {p.profit_rate}% — Max: ${Number(p.maximum_amount).toLocaleString()}
                </option>
              ))}
            </select>
            {prod && (
              <div className="flex items-start gap-2 mt-2 p-3 rounded-xl border border-border-1 bg-surface-2 text-xs text-ink-2">
                <Info className="w-3.5 h-3.5 text-ink-4 flex-shrink-0 mt-0.5" />
                <span>
                  Xad: ${Number(prod.minimum_amount).toLocaleString()} – ${Number(prod.maximum_amount).toLocaleString()} •
                  Faa'iido: {prod.profit_rate}%/sanad •
                  Mudada: {prod.minimum_term}–{prod.maximum_term} bilood
                </span>
              </div>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="field">
              <label className="label">Xadka La Codsanayo ($) *</label>
              <input required type="number" step="0.01" className="input"
                value={form.requested_amount}
                min={prod?.minimum_amount || 0} max={prod?.maximum_amount}
                placeholder="0.00" onChange={e => set('requested_amount', e.target.value)} />
            </div>
            <div className="field">
              <label className="label">Mudada (Bilood) *</label>
              <input required type="number" className="input" value={form.requested_term}
                min={prod?.minimum_term || 1} max={prod?.maximum_term || 36}
                onChange={e => set('requested_term', e.target.value)} />
            </div>
          </div>
          {/* Live preview */}
          {amt > 0 && prod && (
            <div className="grid grid-cols-3 gap-2">
              {[
                { l:'Faa\'iidada',     v:`$${profit.toFixed(2)}` },
                { l:'Wadarta Bixinta', v:`$${total.toFixed(2)}` },
                { l:'Installment/Bil', v:`$${installment.toFixed(2)}` },
              ].map(i => (
                <div key={i.l} className="text-center py-3 rounded-xl border border-border-1 bg-surface-2">
                  <p className="text-sm font-black" style={{ color:'#534AB7' }}>{i.v}</p>
                  <p className="text-[10px] text-ink-3 mt-0.5">{i.l}</p>
                </div>
              ))}
            </div>
          )}
        </Section>

        <Section title="Ujeedada Maalgelin">
          <div className="grid grid-cols-2 gap-3">
            <div className="field">
              <label className="label">Nooca Ujeedada</label>
              <select className="input" value={form.purpose_category} onChange={e => set('purpose_category', e.target.value)}>
                <option value="">— Dooro —</option>
                {['Ganacsiga','Beeraha','Waxbarashada','Caafimaadka','Dhismaha','Gaadiidka','Kale'].map(o => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="label">Nooca Ganacsiga</label>
              <input className="input" value={form.business_type}
                placeholder="Dukaan, Weelbaar..."
                onChange={e => set('business_type', e.target.value)} />
            </div>
          </div>
          <div className="field">
            <label className="label">Faahfaahinta Ujeedada</label>
            <textarea className="input h-20 resize-none" value={form.purpose}
              placeholder="Sharax sababta maalgelin looga baahan yahay..."
              onChange={e => set('purpose', e.target.value)} />
          </div>
          <div className="field">
            <label className="label">Halka Lacagta Dib-u-bixintu ka Timaado</label>
            <textarea className="input h-16 resize-none" value={form.repayment_source}
              placeholder="Lacagta dib-u-bixintu waxay ka timaadaa..."
              onChange={e => set('repayment_source', e.target.value)} />
          </div>
        </Section>

        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="btn btn-primary">
            <Save className="w-4 h-4" />
            {saving ? 'La kaydaynayaa...' : 'Codsi Gudbi'}
          </button>
          <Link href="/financing/applications" className="btn btn-secondary">Jooji</Link>
        </div>
      </form>
    </div>
  );
}
