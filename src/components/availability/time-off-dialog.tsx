"use client";

import { CalendarDays, ChevronLeft, ChevronRight, TriangleAlert } from "lucide-react";
import { Dialog } from "radix-ui";
import { useState } from "react";
import { CloseButton, Modal } from "@/components/ui/modal";
import { CALLS_BY_DATE, type TimeOff } from "@/lib/booking-data";
import { cn } from "@/lib/utils";

// Earliest selectable day in the design's October 2026 calendar.
const MIN_DATE = "2026-10-12";

const iso = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
const format = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-US", { ...options, timeZone: "UTC" }).format(new Date(date));
const dayName = (date: string) => format(date, { weekday: "short", month: "short", day: "numeric" });

type Props = { open: boolean; existing: TimeOff[]; onClose: () => void; onAdd: (value: TimeOff) => void };

export function TimeOffDialog(props: Props) {
  return (
    <Modal
      open={props.open}
      onClose={props.onClose}
      className="[@media(min-height:900px)]:top-[61px] [@media(min-height:900px)]:translate-y-0"
    >
      <Body {...props} />
    </Modal>
  );
}

function Body({ existing, onClose, onAdd }: Props) {
  const [month, setMonth] = useState({ y: 2026, m: 9 });
  const [range, setRange] = useState<{ from: string; to: string } | null>(null);
  const [anchored, setAnchored] = useState(false);
  const [note, setNote] = useState("");

  const first = new Date(Date.UTC(month.y, month.m, 1));
  const blanks = (first.getUTCDay() + 6) % 7;
  const length = new Date(Date.UTC(month.y, month.m + 1, 0)).getUTCDate();
  const blockedBy = (date: string) => existing.find((t) => date >= t.from && date <= t.to);
  const shift = (by: number) => {
    const next = new Date(Date.UTC(month.y, month.m + by, 1));
    setMonth({ y: next.getUTCFullYear(), m: next.getUTCMonth() });
  };

  function pick(date: string) {
    if (anchored && range && date > range.from) {
      setRange({ from: range.from, to: date });
      setAnchored(false);
    } else {
      setRange({ from: date, to: date });
      setAnchored(true);
    }
  }

  const calls = range ? CALLS_BY_DATE.filter((c) => c.date >= range.from && c.date <= range.to) : [];
  const days = range ? (Date.parse(range.to) - Date.parse(range.from)) / 86_400_000 + 1 : 0;
  const blocked = existing[0];

  return (
    <>
      <Dialog.Title className="pr-8 text-xl leading-6 font-semibold">Add unavailable days</Dialog.Title>
      <Dialog.Description className="mt-1.5 text-[13px] text-muted-ink">
        Pick the days you’re not available. No one can book you on these days.
      </Dialog.Description>
      <CloseButton />

      <div className="mt-4 rounded-xl border border-line px-4 pt-4 pb-3.5">
        <div className="flex items-center justify-between">
          <button type="button" aria-label="Previous month" onClick={() => shift(-1)}>
            <ChevronLeft className="size-4" />
          </button>
          <p className="text-sm font-semibold">
            {format(iso(month.y, month.m, 1), { month: "long", year: "numeric" })}
          </p>
          <button type="button" aria-label="Next month" onClick={() => shift(1)}>
            <ChevronRight className="size-4" />
          </button>
        </div>
        <div className="mt-2 grid grid-cols-7 gap-y-1.5 text-center text-[13px]">
          {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
            <span key={d} className="text-[11px] font-medium text-[#8a8a96]">
              {d}
            </span>
          ))}
          {Array.from({ length: blanks }, (_, i) => (
            <span key={`blank-${i}`} />
          ))}
          {Array.from({ length }, (_, i) => {
            const date = iso(month.y, month.m, i + 1);
            const disabled = date < MIN_DATE || !!blockedBy(date);
            const selected = range && date >= range.from && date <= range.to;
            const edge = range && (date === range.from || date === range.to);
            return (
              <button
                key={date}
                type="button"
                disabled={disabled}
                aria-label={dayName(date)}
                aria-pressed={!!selected}
                onClick={() => pick(date)}
                className={cn(
                  "h-9 disabled:text-[#bebdc4]",
                  selected && "bg-[#e2e1e7] font-semibold",
                  edge && "bg-[#18171d] text-white",
                  selected && date === range.from && "rounded-l-lg",
                  selected && date === range.to && "rounded-r-lg",
                )}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
        {blocked && (
          <p className="mt-2.5 text-[11px] text-[#8a8a96]">
            {format(blocked.from, { month: "short", day: "numeric" })}–{format(blocked.to, { day: "numeric" })} is
            already unavailable ({blocked.note})
          </p>
        )}
      </div>

      <p className="mt-[18px] flex h-[37px] items-center gap-2 rounded-lg bg-[#f3f2f0] px-3 text-[13px] font-semibold">
        <CalendarDays className="size-3.5" />
        {range
          ? `${dayName(range.from)} – ${dayName(range.to)} · ${days} ${days === 1 ? "day" : "days"} unavailable`
          : "Select the first and last day"}
      </p>

      <label htmlFor="time-off-note" className="mt-[18px] block text-xs font-semibold">
        Note for yourself (optional)
      </label>
      <input
        id="time-off-note"
        value={note}
        maxLength={60}
        onChange={(e) => setNote(e.target.value)}
        className="mt-2 h-10 w-full rounded-lg border border-line px-3 text-[13px] outline-none focus:border-[#18171d]"
      />

      {calls.length > 0 && (
        <div className="mt-[18px] rounded-xl bg-[#fff4e8] p-4 text-[13px]">
          <p className="flex items-center gap-2 font-semibold text-[#b06810]">
            <TriangleAlert className="size-3.5" />
            {calls.length === 1
              ? "1 booked call falls on these days"
              : `${calls.length} booked calls fall on these days`}
          </p>
          {calls.map((call) => (
            <p key={call.name} className="mt-2">
              <b className="font-semibold">{call.name}</b>
              <span className="ml-2.5 text-xs text-muted-ink">{call.when}</span>
            </p>
          ))}
          <p className="mt-2.5 leading-[19px] text-[#b06810]">
            These calls stay booked. If you can’t make one, cancel it from Upcoming — they’ll get your booking link to
            pick another time.
          </p>
        </div>
      )}

      <div className="mt-[18px] flex justify-end gap-2.5 text-[13px] font-semibold">
        <button type="button" className="h-[41px] rounded-[10px] border border-line px-[18px]" onClick={onClose}>
          Cancel
        </button>
        <button
          type="button"
          disabled={!range}
          className="h-[41px] rounded-[10px] bg-[#18171d] px-[18px] text-white disabled:opacity-40"
          onClick={() => range && onAdd({ id: range.from, ...range, note: note.trim() || "Unavailable" })}
        >
          Add unavailable days
        </button>
      </div>
    </>
  );
}
