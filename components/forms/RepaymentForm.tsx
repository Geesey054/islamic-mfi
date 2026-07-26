'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { DollarSign } from 'lucide-react';

export default function RepaymentForm({ scheduleId, contractId, amountDue }: {
  scheduleId: number; contractId: number; amountDue: number;
}) {
  const [open,    setOpen]    = useState(false);
  const [amount,  setAmount]  = useState(String(amountDue));
  const [payType, setPayType] = useState('1');
  const [ref,     setRef]     = useState('');
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
  const router = useRouter();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/financing/repayments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ schedule_id: scheduleId, contract_id: contractId, amount_paid: parseFloat(amount), payment_type_id: parseInt(payType), reference_no: ref }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Khalad');
      setOpen(false);
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!open) return (
    <button onClick={() => setOpen(true)} className="text-xs text-primary-600 hover:text-primary-800 font-medium flex items-center gap-1">
      <DollarSign className="w-3 h-3" /> Bixin
    </button>
  );

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setOpen(false)}>
      <form onSubmit={submit} onClick={e => e.stopPropagation()}
        className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-sm space-y-4">
        <h3 className="text-base font-semibold text-gray-900">Lacag Bixin</h3>
        {error && <p className="text-xs text-red-600">{error}</p>}
        <div>
          <label className="label">Lacagta ($)</label>
          <input required type="number" step="0.01" className="input" value={amount} onChange={e => setAmount(e.target.value)} />
        </div>
        <div>
          <label className="label">Hababka Lacag Bixinta</label>
          <select className="input" value={payType} onChange={e => setPayType(e.target.value)}>
            <option value="1">Cash</option>
            <option value="2">EVC Plus</option>
            <option value="3">Zaad</option>
            <option value="4">E-Dahab</option>
            <option value="5">Bank Transfer</option>
          </select>
        </div>
        <div>
          <label className="label">Reference No (ikhtiyaar)</label>
          <input className="input" value={ref} onChange={e => setRef(e.target.value)} placeholder="TXN-..." />
        </div>
        <div className="flex gap-2 pt-1">
          <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">
            {loading ? 'La diiwaan geliyaa...' : 'Xaqiiji Lacag Bixin'}
          </button>
          <button type="button" onClick={() => setOpen(false)} className="btn-secondary">Jooji</button>
        </div>
      </form>
    </div>
  );
}
