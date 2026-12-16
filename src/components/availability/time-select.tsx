"use client";

import { Check, ChevronDown } from "lucide-react";
import { Popover } from "radix-ui";
import { useState } from "react";
import { formatTime } from "@/lib/schedule";
import { cn } from "@/lib/utils";

const TIMES = Array.from({ length: 48 }, (_, i) => i * 30);

type Props = { label: string; value: number; isUsed: (time: number) => boolean; onChange: (time: number) => void };

export function TimeSelect({ label, value, isUsed, onChange }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        aria-label={`${label}: ${formatTime(value)}`}
        className="flex h-8 w-[91px] items-center justify-between rounded-lg border border-line bg-white px-2.5 text-[13px] font-medium data-[state=open]:font-semibold data-[state=open]:border-2 data-[state=open]:border-[#18171d]"
      >
        {formatTime(value)}
        <ChevronDown className="size-3 text-muted-ink" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={46}
          className="z-30 w-[189px] rounded-xl border border-line bg-white p-1.5 shadow-modal"
        >
          <div
            role="listbox"
            aria-label={label}
            className="h-[198px] overflow-y-auto"
            // Open with the current value third from the top, as designed.
            ref={(el) => {
              if (el) el.scrollTop = Math.max(0, value / 30 - 2) * 33;
            }}
          >
            {TIMES.map((time) => {
              const used = isUsed(time);
              return (
                <button
                  key={time}
                  type="button"
                  role="option"
                  aria-selected={time === value}
                  disabled={used}
                  onClick={() => {
                    onChange(time);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex h-[33px] w-full items-center justify-between rounded-lg px-2.5 text-[13px] text-primary hover:bg-[#f3f2f0]",
                    time === value && "bg-[#f3f2f0] font-semibold",
                    used && "text-[#bebdc4] hover:bg-transparent",
                  )}
                >
                  {formatTime(time)}
                  {used ? (
                    <span className="text-[10px] font-medium">In use</span>
                  ) : (
                    time === value && <Check className="size-3.5" />
                  )}
                </button>
              );
            })}
          </div>
          <p className="mt-1 border-t border-line px-1 pt-1 text-[11px] leading-[14px] text-[#8a8a96]">
            Times already in your hours are greyed out.
          </p>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
