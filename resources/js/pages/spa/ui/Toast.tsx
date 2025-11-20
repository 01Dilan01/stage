import React from 'react';

export type ToastItem = { id: number; title?: string; message: string; tone?: 'info'|'success'|'error'|'warning'; timeoutMs?: number };

type ToastCtx = { addToast: (t: Omit<ToastItem, 'id'>) => void };
const Ctx = React.createContext<ToastCtx>({ addToast: () => {} });

export function useToast() { return React.useContext(Ctx); }

function ToastView({ item, onRemove }: { item: ToastItem; onRemove: (id: number) => void }) {
  const [show, setShow] = React.useState(false);
  React.useEffect(() => {
    const t = setTimeout(() => setShow(true), 10);
    return () => clearTimeout(t);
  }, []);
  function close() {
    setShow(false);
    setTimeout(() => onRemove(item.id), 180);
  }
  return (
    <div
      className={
        `min-w-[260px] max-w-[360px] rounded-lg border shadow bg-white p-3 text-sm transition-all duration-200 ` +
        (item.tone === 'success' ? 'border-emerald-300' : item.tone === 'error' ? 'border-red-300' : item.tone === 'warning' ? 'border-amber-300' : 'border-gray-200') + ' ' +
        (show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2')
      }
    >
      {item.title && <div className="font-medium text-gray-900 mb-0.5">{item.title}</div>}
      <div className="text-gray-700">{item.message}</div>
      <button onClick={close} className="mt-1.5 text-xs text-gray-500 hover:text-gray-700 transition-colors">Fermer</button>
    </div>
  );
}

export default function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<ToastItem[]>([]);
  const idRef = React.useRef(1);

  const addToast = React.useCallback((t: Omit<ToastItem, 'id'>) => {
    const id = idRef.current++;
    const item: ToastItem = { id, tone: 'info', timeoutMs: 3500, ...t };
    setToasts(prev => [...prev, item]);
    if (item.timeoutMs && item.timeoutMs > 0) {
      setTimeout(() => setToasts(prev => prev.filter(x => x.id !== id)), item.timeoutMs);
    }
  }, []);

  const remove = (id: number) => setToasts(prev => prev.filter(x => x.id !== id));

  return (
    <Ctx.Provider value={{ addToast }}>
      {children}
      <div className="fixed z-[100] bottom-4 right-4 flex flex-col gap-2">
        {toasts.map(t => (
          <ToastView key={t.id} item={t} onRemove={remove} />
        ))}
      </div>
    </Ctx.Provider>
  );
}
