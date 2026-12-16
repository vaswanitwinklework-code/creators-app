import type { ReactNode } from "react";
import { CallToast } from "@/components/dashboard/call-toast";
import { GuardProvider } from "@/components/dashboard/guard";
import { MobileNav, Sidebar } from "@/components/dashboard/sidebar";
import { ToastProvider } from "@/components/ui/toast";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <GuardProvider>
      <ToastProvider>
        <div className="flex min-h-dvh text-[#18171d]">
          <Sidebar />
          <div className="min-w-0 flex-1">
            <MobileNav />
            <main>{children}</main>
          </div>
        </div>
        <CallToast />
      </ToastProvider>
    </GuardProvider>
  );
}
