'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle, XCircle, ArrowRight } from 'lucide-react';

export default function ApprovalActions({ applicationId, currentStatus }: { applicationId: number; currentStatus: string }) {
  const [action,   setAction]   = useState('');
  const [comments, setComments] = useState('');
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');
  const router = useRouter();

  const submit = async (act: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/financing/applications/${applicationId}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: act, comments }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Khalad ayaa dhacay');
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card border-amber-200 bg-amber-50">
      <h3 className="text-sm font-semibold text-amber-900 mb-3">Tallaabada Ansixinta</h3>

      {error && <p className="text-xs text-red-600 mb-2">{error}</p>}

      <div className="mb-3">
        <label className="label text-amber-800">Faallo (ikhtiyaar)</label>
        <textarea
          className="input bg-white h-16 resize-none text-sm"
          placeholder="Faalladaada ku dar..."
          value={comments}
          onChange={e => setComments(e.target.value)}
        />
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {currentStatus === 'submitted' && (
          <button disabled={loading} onClick={() => submit('forward_to_review')}
            className="btn-secondary text-xs border-blue-200 text-blue-700 hover:bg-blue-50">
            <ArrowRight className="w-3.5 h-3.5" /> U Diro Daawaynta
          </button>
        )}
        {(currentStatus === 'under_review') && (
          <button disabled={loading} onClick={() => submit('forward_to_committee')}
            className="btn-secondary text-xs border-blue-200 text-blue-700 hover:bg-blue-50">
            <ArrowRight className="w-3.5 h-3.5" /> U Diro Guddiga
          </button>
        )}
        <button disabled={loading} onClick={() => submit('approved')}
          className="btn-primary text-xs bg-green-600 hover:bg-green-700">
          <CheckCircle className="w-3.5 h-3.5" /> Ansixii
        </button>
        <button disabled={loading} onClick={() => submit('rejected')}
          className="btn-secondary text-xs border-red-200 text-red-700 hover:bg-red-50">
          <XCircle className="w-3.5 h-3.5" /> Diid
        </button>
      </div>
    </div>
  );
}
