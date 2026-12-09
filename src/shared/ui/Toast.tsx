import { AnimatePresence, m } from "motion/react";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

// App-wide toast. Any component: const toast = useToast(); toast("Copied ✓").
const Ctx = createContext<(msg: string) => void>(() => {});
export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<string | null>(null);
  const [id, setId] = useState(0);
  const show = useCallback((t: string) => { setMsg(t); setId((n) => n + 1); }, []);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 2000);
    return () => clearTimeout(t);
  }, [msg, id]);

  return (
    <Ctx.Provider value={show}>
      {children}
      <AnimatePresence>
        {msg && (
          <m.div
            key={id}
            role="status"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 30, opacity: 0 }}
            className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border border-line bg-panel px-4 py-2 font-mono text-xs text-text shadow-lg"
          >
            {msg}
          </m.div>
        )}
      </AnimatePresence>
    </Ctx.Provider>
  );
}
