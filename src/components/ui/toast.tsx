"use client";

import { Check } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

type Toast = { message: string; undo?: () => void };
const ToastContext = createContext<(toast: Toast) => void>(() => {});
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const show = useCallback((next: Toast) => setToast(next), []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-[30px] z-50 flex justify-center px-3">
        {toast && (
          <div className="pointer-events-auto flex min-h-10 items-center gap-3 rounded-[10px] bg-[#1c9e57] px-[18px] py-2.5 text-[13px] text-white shadow-card">
            <Check className="size-4 shrink-0" />
            {toast.message}
            {toast.undo && (
              <button
                type="button"
                className="font-semibold underline"
                onClick={() => {
                  toast.undo?.();
                  setToast(null);
                }}
              >
                Undo
              </button>
            )}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}
