"use client";

import { Video, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/toast";
import { useCallState } from "@/lib/store";
import { cn } from "@/lib/utils";

/** "Upcoming" and "live" call popup, shown on every dashboard page. */
export function CallToast() {
  const state = useCallState();
  const notify = useToast();
  const [hidden, setHidden] = useState<"dismissed" | "snoozed" | null>(null);

  useEffect(() => {
    if (hidden !== "snoozed") return;
    const timer = setTimeout(() => setHidden(null), 5 * 60_000);
    return () => clearTimeout(timer);
  }, [hidden]);

  if (state === "later" || hidden) return null;
  const live = state === "live";

  return (
    <section
      aria-label="Call notification"
      className="fixed top-16 right-4 z-30 w-[359px] lg:top-6 lg:right-[25px] max-w-[calc(100vw-32px)] rounded-2xl border border-line bg-white p-4 text-[#18171d] shadow-modal"
    >
      <div className="flex gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#f5f6f9] text-sm font-semibold">
          K
        </span>
        <div>
          <p className={cn("text-[11px] leading-4 font-semibold text-muted-ink", live && "text-[#d94848]")}>
            {live ? "● LIVE NOW" : "STARTS IN 10 MIN"}
          </p>
          <p className="text-[15px] leading-5 font-semibold">
            {live ? "Kabir is waiting — your call has started" : "Your call with Kabir is coming up"}
          </p>
          <p className="text-xs text-muted-ink">Kabir Singh · Video · 30 min</p>
        </div>
        <button
          type="button"
          aria-label="Close notification"
          className="ml-auto self-start"
          onClick={() => setHidden("dismissed")}
        >
          <X className="size-4 text-muted-ink" strokeWidth={1.5} />
        </button>
      </div>
      <div className="mt-2.5 grid grid-cols-2 gap-2 text-[13px] font-semibold">
        <button
          type="button"
          className="h-[34px] rounded-lg border border-line"
          onClick={() => setHidden(live ? "dismissed" : "snoozed")}
        >
          {live ? "Dismiss" : "Remind me in 5 min"}
        </button>
        <button
          type="button"
          className={cn(
            "flex h-[34px] items-center justify-center gap-2 rounded-lg text-white",
            live ? "bg-[#d94848]" : "bg-[#18171d]",
          )}
          onClick={() => notify({ message: "The call screen isn't part of this design yet" })}
        >
          <Video className="size-3.5" />
          {live ? "Join now" : "Open lobby"}
        </button>
      </div>
    </section>
  );
}
