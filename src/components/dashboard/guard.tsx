"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createContext, useContext, useRef, type ComponentProps, type ReactNode, type RefObject } from "react";

// A page with unsaved changes sets the guard; guarded links ask it before navigating.
type Guard = ((proceed: () => void) => void) | null;
const GuardContext = createContext<RefObject<Guard> | null>(null);

export function GuardProvider({ children }: { children: ReactNode }) {
  const guard = useRef<Guard>(null);
  return <GuardContext.Provider value={guard}>{children}</GuardContext.Provider>;
}

export const useNavigationGuard = () => useContext(GuardContext)!;

export function GuardedLink({ href, ...props }: ComponentProps<typeof Link> & { href: string }) {
  const guardRef = useNavigationGuard();
  const router = useRouter();
  return (
    <Link
      href={href}
      {...props}
      onNavigate={(event) => {
        if (!guardRef.current) return;
        event.preventDefault();
        guardRef.current(() => router.push(href));
      }}
    />
  );
}
