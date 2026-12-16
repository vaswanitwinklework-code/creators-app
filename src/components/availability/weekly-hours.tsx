"use client";

import { Check, Plus, Shield, Trash2, X } from "lucide-react";
import { Checkbox, Popover } from "radix-ui";
import { useState } from "react";
import { copyDays, DAYS, fits, formatRange, isTaken, sameHours, type Day, type Range } from "@/lib/schedule";
import { cn } from "@/lib/utils";
import { TimeSelect } from "./time-select";

export function Tick({ label, ...props }: Checkbox.CheckboxProps & { label: string }) {
  return (
    <Checkbox.Root
      aria-label={label}
      {...props}
      className="grid size-[19px] shrink-0 place-items-center rounded-[5px] border border-[#cfced4] bg-white data-[state=checked]:border-[#18171d] data-[state=checked]:bg-[#18171d] data-[state=checked]:text-white disabled:data-[state=checked]:border-line disabled:data-[state=checked]:bg-[#f3f2f0] disabled:data-[state=checked]:text-[#bebdc4]"
    >
      <Checkbox.Indicator>
        <Check className="size-3" strokeWidth={2.5} />
      </Checkbox.Indicator>
    </Checkbox.Root>
  );
}

const chip =
  "h-8 rounded-lg border border-line bg-white px-3 text-[13px] font-medium whitespace-nowrap hover:border-[#bebdc4]";

// First free one-hour slot, preferring the evening.
function suggest(ranges: Range[]): Range {
  for (let start = 19 * 60; start < 23 * 60; start += 30) {
    if (fits([start, start + 120], ranges)) return [start, start + 120];
  }
  for (let start = 7 * 60; start < 19 * 60; start += 30) {
    if (fits([start, start + 60], ranges)) return [start, start + 60];
  }
  return [0, 60];
}

export type Editing = { day: number; index: number | null; value: Range } | null;

// The week with the slot being edited put in, if it doesn't clash.
export function applyEdit(week: Day[], editing: Editing): Day[] {
  if (!editing) return week;
  return week.map((day, i) => {
    if (i !== editing.day) return day;
    const others = day.ranges.filter((_, j) => j !== editing.index);
    if (!fits(editing.value, others)) return day;
    return { ...day, ranges: [...others, editing.value].sort((a, b) => a[0] - b[0]) };
  });
}

type Props = {
  week: Day[];
  onChange: (week: Day[]) => void;
  editing: Editing;
  setEditing: (editing: Editing) => void;
};

export function WeeklyHours({ week, onChange, editing, setEditing }: Props) {
  const setDay = (i: number, day: Day) => onChange(week.map((d, j) => (j === i ? day : d)));

  return (
    <section className="rounded-2xl border border-line p-4 sm:p-6">
      <h2 className="text-base leading-5 font-semibold">Weekly hours</h2>
      <p className="mt-[3px] text-[13px] leading-[18px] text-muted-ink">
        Set when you’re free. Fans and brands book from these hours — you approve every request. Brand calls follow your
        AI agent’s hours while it’s on.
      </p>
      <ul className="mt-[19px]">
        {week.map((day, i) => {
          const name = DAYS[i];
          const open = editing?.day === i ? editing : null;
          const others = day.ranges.filter((_, j) => j !== open?.index);
          return (
            <li
              key={name}
              className={cn(
                "flex min-h-[58px] flex-wrap items-center border-b border-line py-3 last:border-0 sm:flex-nowrap",
                !day.enabled && "min-h-11 py-0",
              )}
            >
              <Tick
                label={`Available on ${name}`}
                checked={day.enabled}
                onCheckedChange={(on) => {
                  setEditing(null);
                  setDay(i, { enabled: !!on, ranges: on && !day.ranges.length ? [[600, 1080]] : day.ranges });
                }}
              />
              <span
                className={cn(
                  "ml-[17px] w-[115px] shrink-0 text-sm font-semibold",
                  !day.enabled && "font-medium text-[#8a8a96]",
                )}
              >
                {name}
              </span>
              <div className="order-last mt-2.5 flex w-full flex-col gap-[13px] sm:order-none sm:mt-0 sm:w-auto sm:flex-1">
                {day.enabled ? (
                  <div className="flex flex-wrap items-center gap-2">
                    {day.ranges.map((range, index) => (
                      <button
                        key={index}
                        type="button"
                        className={chip}
                        onClick={() => setEditing({ day: i, index, value: range })}
                      >
                        {formatRange(range)}
                      </button>
                    ))}
                    {!open && (
                      <button
                        type="button"
                        aria-label={`Add hours on ${name}`}
                        className={cn(chip, "grid w-[30px] place-items-center px-0")}
                        onClick={() => setEditing({ day: i, index: null, value: suggest(day.ranges) })}
                      >
                        <Plus className="size-3.5" />
                      </button>
                    )}
                  </div>
                ) : (
                  <span className="text-[13px] text-[#8a8a96]">Unavailable</span>
                )}
                {open && (
                  <div className="flex w-fit max-w-full flex-wrap items-center gap-1.5 rounded-xl bg-[#f3f2f0] p-1.5">
                    <TimeSelect
                      label="Start time"
                      value={open.value[0]}
                      isUsed={(t) => isTaken(t, others)}
                      onChange={(t) => setEditing({ ...open, value: [t, Math.max(open.value[1], t + 30)] })}
                    />
                    <span className="text-muted-ink">–</span>
                    <TimeSelect
                      label="End time"
                      value={open.value[1]}
                      isUsed={(t) => isTaken(t, others)}
                      onChange={(t) => setEditing({ ...open, value: [open.value[0], t] })}
                    />
                    <button
                      type="button"
                      aria-label="Confirm hours"
                      disabled={!fits(open.value, others)}
                      className="grid size-7 place-items-center rounded-lg bg-[#18171d] text-white disabled:opacity-30"
                      onClick={() => {
                        setDay(i, { ...day, ranges: [...others, open.value].sort((a, b) => a[0] - b[0]) });
                        setEditing(null);
                      }}
                    >
                      <Check className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Cancel"
                      className="grid size-7 place-items-center rounded-lg border border-line"
                      onClick={() => setEditing(null)}
                    >
                      <X className="size-3.5 text-muted-ink" />
                    </button>
                    {open.index !== null && (
                      <button
                        type="button"
                        aria-label="Remove these hours"
                        className="grid size-7 place-items-center rounded-lg border border-line"
                        onClick={() => {
                          setDay(i, { enabled: others.length > 0, ranges: others });
                          setEditing(null);
                        }}
                      >
                        <Trash2 className="size-3.5 text-muted-ink" />
                      </button>
                    )}
                  </div>
                )}
              </div>
              <CopyHours week={week} from={i} onCopy={(to) => onChange(copyDays(week, i, to))} />
            </li>
          );
        })}
      </ul>
      <div
        className={cn(
          "mt-2 flex gap-3 rounded-xl bg-[#f5f6f9] px-3.5 py-[11px] text-xs leading-[18px] text-muted-ink",
          !week[6].enabled && "mt-[19px]",
        )}
      >
        <Shield className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.5} />
        <p>
          Changes to your hours only apply to new bookings — calls already booked won’t change. Every request needs your
          approval, and unanswered requests expire after 48h or 2h before the call.
        </p>
      </div>
    </section>
  );
}

function CopyHours({ week, from, onCopy }: { week: Day[]; from: number; onCopy: (to: number[]) => void }) {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<number[]>([]);
  const source = week[from];
  const others = DAYS.map((_, i) => i).filter((i) => i !== from);
  const same = others.filter((i) => sameHours(week[i], source));

  function toggle(next: boolean) {
    setOpen(next);
    if (!next) return;
    // Preselect weekdays that differ; if they all match, the other working days.
    const differing = others.filter((i) => week[i].enabled && !same.includes(i));
    const weekdays = differing.filter((i) => i < 5);
    setPicked(weekdays.length ? weekdays : differing);
  }

  const short = (i: number) => DAYS[i].slice(0, 3);
  const sameList = same.map(short);

  return (
    <Popover.Root open={open} onOpenChange={toggle}>
      <Popover.Trigger
        aria-label={`Copy ${DAYS[from]}'s hours`}
        disabled={!source.enabled}
        className="ml-auto pl-2 text-xs font-medium text-[#8a8a96] sm:ml-2 sm:pl-0 data-[state=open]:font-semibold data-[state=open]:text-[#18171d]"
      >
        Copy
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={44}
          collisionPadding={8}
          className="z-30 max-h-(--radix-popover-content-available-height) w-[278px] overflow-auto rounded-xl border border-line bg-white p-4 shadow-modal"
        >
          <p className="text-sm font-semibold">Copy {DAYS[from]}’s hours to</p>
          <p className="mt-2 text-xs text-muted-ink">{source.ranges.map(formatRange).join(", ")}</p>
          {sameList.length > 0 && (
            <p className="mt-2 rounded-lg bg-[#f3f2f0] px-2.5 py-2 text-xs leading-4 text-muted-ink">
              {sameList.length > 1
                ? `${sameList.slice(0, -1).join(", ")} and ${sameList.at(-1)} already have`
                : `${sameList[0]} already has`}{" "}
              these hours — nothing to copy there.
            </p>
          )}
          <ul className="mt-1.5">
            {others.map((i) => {
              const identical = same.includes(i);
              return (
                <li key={i} className="flex h-9 items-center gap-2 text-[13px] font-medium">
                  <Tick
                    label={DAYS[i]}
                    disabled={identical}
                    checked={identical || picked.includes(i)}
                    onCheckedChange={(on) => setPicked(on ? [...picked, i] : picked.filter((p) => p !== i))}
                  />
                  <span className={cn(identical && "text-[#8a8a96]")}>{DAYS[i]}</span>
                  <span className="ml-auto text-[11px] font-medium text-[#8a8a96]">
                    {identical ? "Same hours" : !week[i].enabled && "Turns it on"}
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="mt-1 text-[11px] text-[#8a8a96]">Replaces the hours on the days you pick.</p>
          <div className="mt-2 flex justify-end gap-2 text-[13px] font-semibold">
            <button
              type="button"
              className="h-[34px] rounded-lg border border-line px-3.5"
              onClick={() => setOpen(false)}
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!picked.length}
              className="h-[34px] rounded-lg bg-[#18171d] px-3.5 text-white disabled:opacity-40"
              onClick={() => {
                onCopy(picked);
                setOpen(false);
              }}
            >
              {picked.length === 1 ? `Copy to ${DAYS[picked[0]]}` : `Copy to ${picked.length} days`}
            </button>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
