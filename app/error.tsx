'use client';
import { useEffect } from 'react';

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div className="min-h-screen bg-surface-2 flex items-center justify-center p-8">
      <div className="text-center max-w-md">
        <div className="inline-flex w-20 h-20 rounded-3xl items-center justify-center mb-6"
             style={{ background: '#FCEBEB' }}>
          <span className="text-4xl">⚠️</span>
        </div>
        <h1 className="text-2xl font-black text-ink-1 mb-2">Khalad ayaa dhacay</h1>
        <p className="text-ink-3 text-sm mb-6">{error.message || 'Nidaamka khalad ayuu ku dhacay. Fadlan isku day mar kale.'}</p>
        <div className="flex gap-3 justify-center">
          <button onClick={reset} className="btn-primary">Isku Day Markale</button>
          <a href="/dashboard" className="btn-secondary">Dashboard</a>
        </div>
      </div>
    </div>
  );
}
