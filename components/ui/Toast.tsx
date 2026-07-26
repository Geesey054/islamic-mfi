'use client';
import { useState, useEffect, createContext, useContext, useCallback } from 'react';
import { CheckCircle, XCircle, X } from 'lucide-react';

type Toast = { id: number; type: 'ok' | 'err'; msg: string };
type ToastCtx = { ok: (m: string) => void; err: (m: string) => void };

const Ctx = createContext<ToastCtx>({ ok: () => {}, err: () => {} });
export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const add = useCallback((type: 'ok' | 'err', msg: string) => {
    const id = Date.now();
    setToasts(p => [...p, { id, type, msg }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3500);
  }, []);
  const ok  = useCallback((m: string) => add('ok',  m), [add]);
  const err = useCallback((m: string) => add('err', m), [add]);

  return (
    <Ctx.Provider value={{ ok, err }}>
      {children}
      <div className="fixed bottom-5 right-5 z-[200] space-y-2">
        {toasts.map(t => (
          <div key={t.id} className={t.type === 'ok' ? 'toast-ok' : 'toast-err'}
               style={{ animation: 'slideIn .25s ease' }}>
            {t.type === 'ok' ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
            <span>{t.msg}</span>
            <button onClick={() => setToasts(p => p.filter(x => x.id !== t.id))}
              className="ml-2 opacity-60 hover:opacity-100"><X className="w-3 h-3" /></button>
          </div>
        ))}
      </div>
      <style>{`@keyframes slideIn{from{transform:translateX(120%);opacity:0}to{transform:translateX(0);opacity:1}}`}</style>
    </Ctx.Provider>
  );
}
