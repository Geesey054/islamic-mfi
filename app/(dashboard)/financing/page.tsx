'use client';
import { useState, useEffect } from 'react';
import { Plus, X, Save, Package } from 'lucide-react';

function fc(n: number) { return '$' + Number(n||0).toLocaleString(); }

const CONTRACT_BADGE: Record<string,string> = {
  murabaha:'badge-brand', musharaka:'badge-info', mudaraba:'badge-info',
  ijara:'badge-warn', qard_hasan:'badge-gray',
};

const INIT = {
  product_group_id:'1', product_code:'', product_name:'', minimum_amount:'',
  maximum_amount:'', profit_rate:'', repayment_frequency:'monthly',
  minimum_term:'3', maximum_term:'24', requires_guarantor:false,
  requires_collateral:false, status:'active',
};

export default function FinancingProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [modal,    setModal]    = useState(false);
  const [form,     setForm]     = useState<any>(INIT);
  const [saving,   setSaving]   = useState(false);
  const [error,    setError]    = useState('');
  const set = (k: string, v: any) => setForm((p: any) => ({...p, [k]: v}));

  const load = async () => {
    setLoading(true);
    const res  = await fetch('/api/financing/products').catch(()=>null);
    const data = res ? await res.json() : {};
    setProducts(data.data || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      const res = await fetch('/api/financing/products', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({
          ...form,
          product_group_id: parseInt(form.product_group_id),
          minimum_amount:   parseFloat(form.minimum_amount),
          maximum_amount:   parseFloat(form.maximum_amount),
          profit_rate:      parseFloat(form.profit_rate),
          minimum_term:     parseInt(form.minimum_term),
          maximum_term:     parseInt(form.maximum_term),
          requires_guarantor:  form.requires_guarantor ? 1 : 0,
          requires_collateral: form.requires_collateral ? 1 : 0,
        }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error||'Khalad');
      setModal(false); setForm(INIT); load();
    } catch (e: any) { setError(e.message); }
    finally { setSaving(false); }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Alaabta Maalgelin</h1>
          <p className="page-sub">{products.length} alaab</p>
        </div>
        <button onClick={() => { setModal(true); setError(''); setForm(INIT); }} className="btn btn-primary">
          <Plus className="w-4 h-4" /> Alaab Cusub
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(4)].map((_,i) => <div key={i} className="card h-48 animate-pulse"><div className="skeleton h-full rounded-xl" /></div>)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((p: any) => (
            <div key={p.product_id} className="card-hover">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl flex items-center justify-center"
                       style={{ background:'linear-gradient(135deg,#534AB7,#8F83E2)' }}>
                    <Package className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-bold text-ink-1">{p.product_name}</p>
                    <p className="text-[10px] font-mono text-ink-4">{p.product_code}</p>
                  </div>
                </div>
                <span className={p.status === 'active' ? 'badge-ok' : 'badge-gray'}>
                  {p.status === 'active' ? 'Firfircoon' : 'Xidhan'}
                </span>
              </div>

              <div className="mb-3">
                <span className={CONTRACT_BADGE[p.sharia_contract] || 'badge-gray'}>{p.group_name}</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {[
                  { l:'Xad Yar', v:`${fc(p.minimum_amount)}`, bg:'#F8F9FC' },
                  { l:'Xad Weyn', v:`${fc(p.maximum_amount)}`, bg:'#F8F9FC' },
                  { l:"Faa'iido", v:`${p.profit_rate}% / Sanad`, bg:'#EEEDFE', color:'#534AB7' },
                  { l:'Mudada', v:`${p.minimum_term}–${p.maximum_term} Bil`, bg:'#F8F9FC' },
                ].map(i => (
                  <div key={i.l} className="rounded-xl p-2.5 text-center" style={{ background: i.bg }}>
                    <p className="text-xs text-ink-3 font-medium mb-0.5">{i.l}</p>
                    <p className={`text-sm font-black ${i.color ? '' : 'text-ink-1'}`} style={i.color ? { color: i.color } : {}}>{i.v}</p>
                  </div>
                ))}
              </div>

              {(p.requires_guarantor || p.requires_collateral) && (
                <div className="flex gap-2 mt-3">
                  {p.requires_guarantor  && <span className="badge-gray">Dammaanad</span>}
                  {p.requires_collateral && <span className="badge-gray">Hantida</span>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal-box max-w-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-hdr">
              <h3 className="text-base font-bold text-ink-1">Alaab Cusub Ku Dar</h3>
              <button onClick={() => setModal(false)} className="btn-icon btn-ghost"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                {error && <div className="rounded-xl px-3 py-2.5 text-sm font-semibold border" style={{ background:'#FCEBEB', borderColor:'#F7C1C1', color:'#501313' }}>{error}</div>}

                <div className="field">
                  <label className="label">Nooca Heshiiska *</label>
                  <select required className="input" value={form.product_group_id} onChange={e => set('product_group_id', e.target.value)}>
                    <option value="1">Murabaha</option>
                    <option value="2">Musharaka</option>
                    <option value="3">Mudaraba</option>
                    <option value="4">Ijara</option>
                    <option value="5">Qard Hasan</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="field">
                    <label className="label">Koodhka *</label>
                    <input required className="input" value={form.product_code} placeholder="MRB-003"
                      onChange={e => set('product_code', e.target.value.toUpperCase())} />
                  </div>
                  <div className="field">
                    <label className="label">Magaca Alaabta *</label>
                    <input required className="input" value={form.product_name} placeholder="Murabaha Ganacsiga"
                      onChange={e => set('product_name', e.target.value)} />
                  </div>
                  <div className="field">
                    <label className="label">Xad Yar ($) *</label>
                    <input required type="number" step="0.01" className="input" value={form.minimum_amount}
                      placeholder="100" onChange={e => set('minimum_amount', e.target.value)} />
                  </div>
                  <div className="field">
                    <label className="label">Xad Weyn ($) *</label>
                    <input required type="number" step="0.01" className="input" value={form.maximum_amount}
                      placeholder="10000" onChange={e => set('maximum_amount', e.target.value)} />
                  </div>
                  <div className="field">
                    <label className="label">Faa'iido (% / Sanad) *</label>
                    <input required type="number" step="0.01" className="input" value={form.profit_rate}
                      placeholder="15" onChange={e => set('profit_rate', e.target.value)} />
                  </div>
                  <div className="field">
                    <label className="label">Hababka Bixinta</label>
                    <select className="input" value={form.repayment_frequency} onChange={e => set('repayment_frequency', e.target.value)}>
                      <option value="weekly">Todobaadlaha</option>
                      <option value="biweekly">Labo Todobaad</option>
                      <option value="monthly">Bishii</option>
                      <option value="quarterly">Rubuc Sanad</option>
                      <option value="lump_sum">Hal Mar</option>
                    </select>
                  </div>
                  <div className="field">
                    <label className="label">Mudada Yar (Bil) *</label>
                    <input required type="number" className="input" value={form.minimum_term}
                      onChange={e => set('minimum_term', e.target.value)} />
                  </div>
                  <div className="field">
                    <label className="label">Mudada Weyn (Bil) *</label>
                    <input required type="number" className="input" value={form.maximum_term}
                      onChange={e => set('maximum_term', e.target.value)} />
                  </div>
                </div>

                <div className="field">
                  <label className="label">Xaalad</label>
                  <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
                    <option value="active">Firfircoon</option>
                    <option value="draft">Muswaada</option>
                    <option value="inactive">Xidhan</option>
                  </select>
                </div>

                <div className="flex gap-6 pt-1">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.requires_guarantor}
                      onChange={e => set('requires_guarantor', e.target.checked)}
                      className="w-4 h-4 rounded" />
                    <span className="text-sm font-medium text-ink-2">Dammaanad u baahan</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.requires_collateral}
                      onChange={e => set('requires_collateral', e.target.checked)}
                      className="w-4 h-4 rounded" />
                    <span className="text-sm font-medium text-ink-2">Hantida u baahan</span>
                  </label>
                </div>
              </div>
              <div className="modal-ftr">
                <button type="button" onClick={() => setModal(false)} className="btn btn-secondary">Jooji</button>
                <button type="submit" disabled={saving} className="btn btn-primary">
                  <Save className="w-4 h-4" />
                  {saving ? 'Kaydaynayaa...' : 'Kaydso Alaabta'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
