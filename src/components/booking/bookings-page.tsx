"use client";

import { useSessionFlag } from "@/lib/store";
import { DashboardView } from "./dashboard-view";
import { FirstTime } from "./first-time";

/** New creators see the setup page until they save their availability. */
export function BookingsPage() {
  return useSessionFlag("firstTime") ? <FirstTime /> : <DashboardView />;
}
