"use client";

import { useMutation } from "@tanstack/react-query";
import { ArrowLeft, ArrowUpRight, CalendarDays, ChevronDown, CircleDollarSign, Globe, X } from "lucide-react";
import { Dialog, DropdownMenu } from "radix-ui";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { GuardedLink, useNavigationGuard } from "@/components/dashboard/guard";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { BOOKING_LINK, RECOMMENDED_RULES, type Availability, type TimeOff } from "@/lib/booking-data";
import { useAvailability } from "@/lib/store";
import { cn } from "@/lib/utils";
import { saveAvailability } from "@/server/booking-actions";
import { TimeOffDialog } from "./time-off-dialog";
import { applyEdit, WeeklyHours, type Editing } from "./weekly-hours";

const noSubscribe = () => () => {};

function Select({
  label,
  value,
  options,
  onChange,
  className,
  icon,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  className?: string;
  icon?: ReactNode;
}) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        aria-label={label}
        className={cn(
          "flex h-[31px] items-center gap-2 rounded-lg bg-[#f5f6f9] px-2.5 text-[13px] font-medium",
          className,
        )}
      >
        {icon}
        {value}
        <ChevronDown className="size-3 text-muted-ink" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={4}
          className="z-30 rounded-xl border border-line bg-white p-1.5 shadow-modal"
        >
          <DropdownMenu.RadioGroup value={value} onValueChange={onChange}>
            {options.map((option) => (
              <DropdownMenu.RadioItem
                key={option}
                value={option}
                className="cursor-pointer rounded-lg px-2.5 py-1.5 text-[13px] outline-none data-[highlighted]:bg-[#f3f2f0] data-[state=checked]:font-semibold"
              >
                {option}
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

export function AvailabilityView() {
  const [saved, setSaved] = useAvailability();
  const [draft, setDraft] = useState<Availability>(saved);
  const [timezone, setTimezone] = useState("Asia/Kolkata (IST)");
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Editing>(null);
  const [tab, setTab] = useState<"availability" | "pricing">("availability");
  const [leaving, setLeaving] = useState<{ proceed: () => void; toTab: boolean } | null>(null);
  const guardRef = useNavigationGuard();
  const notify = useToast();
  // The design has a plain version (first-time setup) and a tabbed one (from "Manage availability & Pricing").
  const tabbed = useSyncExternalStore(
    noSubscribe,
    () => location.search.includes("tabs"),
    () => false,
  );

  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const save = useMutation({
    mutationFn: async (next: Availability) => {
      await saveAvailability();
      return next;
    },
    onSuccess: (next) => {
      setSaved(() => next);
      sessionStorage.removeItem("firstTime");
      notify({ message: "Availability saved · Your booked calls stay as they are" });
    },
  });

  useEffect(() => {
    if (!dirty) return;
    guardRef.current = (proceed) => setLeaving({ proceed, toTab: false });
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => {
      guardRef.current = null;
      window.removeEventListener("beforeunload", warn);
    };
  }, [dirty, guardRef]);

  const setRule = (key: keyof Availability["rules"], value: string) =>
    setDraft({ ...draft, rules: { ...draft.rules, [key]: value } });

  async function saveThenLeave() {
    const next = leaving!;
    setLeaving(null);
    await save.mutateAsync(draft);
    guardRef.current = null;
    next.proceed();
  }

  return (
    <div className="px-4 pt-7 pb-24 lg:pr-10 lg:pl-[34px]">
      <GuardedLink href="/bookings" className="inline-flex items-center gap-1.5 text-[13px] text-muted-ink">
        <ArrowLeft className="size-3.5" strokeWidth={1.5} />
        Bookings
      </GuardedLink>

      <header className="mt-[19px] flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl leading-8 font-semibold text-primary">
            {tabbed ? "Availability & pricing" : "Availability"}
          </h1>
          <p className="mt-1 text-sm text-muted-ink">Set when people can book you, and what your calls cost.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Select
            label="Time zone"
            icon={<Globe className="size-3.5" strokeWidth={1.5} />}
            value={timezone}
            options={["Asia/Kolkata (IST)", "Europe/London (GMT)", "America/New_York (ET)"]}
            onChange={setTimezone}
            className="h-10 border border-line bg-white px-4 text-ink"
          />
          <button
            type="button"
            disabled={(!dirty && !editing) || save.isPending}
            onClick={() => {
              const next = { ...draft, week: applyEdit(draft.week, editing) };
              setDraft(next);
              setEditing(null);
              save.mutate(next);
            }}
            className={cn(
              "h-10 min-w-[146px] rounded-[10px] bg-[#18171d] px-[18px] text-sm font-semibold text-white",
              !dirty && !editing && "bg-[#ebeae6] text-[#a7a5ae]",
            )}
          >
            {save.isPending ? "Saving…" : "Save availability"}
          </button>
        </div>
      </header>

      {tabbed && (
        <div role="tablist" className="mt-[21px] inline-flex gap-1 rounded-xl border border-line p-1">
          {(
            [
              ["availability", "Availability", CalendarDays],
              ["pricing", "Pricing", CircleDollarSign],
            ] as const
          ).map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => {
                if (key === "pricing" && dirty) setLeaving({ proceed: () => setTab("pricing"), toTab: true });
                else setTab(key);
              }}
              className={cn(
                "flex h-9 items-center gap-2 rounded-lg px-[18px] text-sm font-medium text-muted-ink",
                tab === key && "bg-[#18171d] font-semibold text-white",
              )}
            >
              <Icon className="size-3.5" />
              {label}
            </button>
          ))}
        </div>
      )}

      {tab === "pricing" ? (
        <p className="mt-6 rounded-2xl border border-dashed border-line p-10 text-center text-sm text-muted-ink">
          The Pricing tab isn’t part of this design yet.
        </p>
      ) : (
        <div className={cn("flex flex-col gap-[25px] xl:flex-row", "mt-6")}>
          <div className="min-w-0 flex-1">
            <WeeklyHours
              week={draft.week}
              onChange={(week) => setDraft({ ...draft, week })}
              editing={editing}
              setEditing={setEditing}
            />
          </div>
          <div className="space-y-4 xl:w-[360px] xl:shrink-0">
            <section className="rounded-2xl border border-line p-5">
              <h2 className="pt-0.5 text-base leading-5 font-semibold">Unavailable days</h2>
              <p className="mt-3 text-xs leading-4 text-muted-ink">
                No one can book you on these days. If your AI agent is on, it still takes brand calls.
              </p>
              <ul className="mt-3 space-y-2">
                {draft.timeOff.map((item) => (
                  <TimeOffRow
                    key={item.id}
                    item={item}
                    onRemove={() => setDraft({ ...draft, timeOff: draft.timeOff.filter((t) => t !== item) })}
                  />
                ))}
              </ul>
              <button
                type="button"
                className="mt-3 h-[35px] w-full rounded-[10px] border border-line text-[13px] font-semibold"
                onClick={() => setAdding(true)}
              >
                Add unavailable days
              </button>
            </section>

            <section className="rounded-2xl border border-line p-5 pb-[17px]">
              <h2 className="text-[15px] leading-5 font-semibold">Booking rules</h2>
              <p className="mt-3.5 text-xs text-muted-ink">Recommended settings — most creators keep these.</p>
              <div className="mt-3.5 space-y-3.5 text-[13px]">
                {(
                  [
                    ["breakTime", "Break between calls", ["0 min", "5 min", "15 min", "30 min"]],
                    ["notice", "Notice before a booking", ["2 hours", "12 hours", "24 hours", "48 hours"]],
                    ["window", "Book up to", ["7 days ahead", "14 days ahead", "30 days ahead", "60 days ahead"]],
                  ] as const
                ).map(([key, label, options]) => (
                  <div key={key} className="flex items-center justify-between font-medium text-ink">
                    {label}
                    <Select
                      label={label}
                      value={draft.rules[key]}
                      options={[...options]}
                      onChange={(v) => setRule(key, v)}
                    />
                  </div>
                ))}
              </div>
              <button
                type="button"
                className="mt-3.5 text-xs font-semibold text-ink"
                onClick={() => setDraft({ ...draft, rules: RECOMMENDED_RULES })}
              >
                Reset to recommended
              </button>
            </section>

            {!tabbed && (
              <section className="rounded-2xl border border-line p-5 pb-[17px]">
                <h2 className="text-[15px] leading-5 font-semibold">Barter collaborations</h2>
                <p className="mt-3 text-xs leading-4 text-muted-ink">
                  Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram
                  follower count.
                </p>
                <p className="mt-2 flex gap-2 text-[13px] font-semibold tracking-[-0.01em] whitespace-nowrap">
                  <span className="mt-1.5 size-2 shrink-0 rounded-full bg-[#18171d]" />
                  Available to you — under 10,000 Instagram followers
                </p>
                <p className="mt-2.5 text-xs leading-4 text-muted-ink">
                  AI never takes a barter call, even if your AI agent is on. You’ll handle those yourself.
                </p>
              </section>
            )}
          </div>
        </div>
      )}

      <div className="fixed right-3 bottom-3 z-20 flex h-[52px] items-center whitespace-nowrap sm:right-[34px] sm:bottom-[25px] gap-2.5 rounded-full border border-line bg-white pr-2 pl-4 shadow-modal">
        <Globe className="size-3.5" strokeWidth={1.5} />
        <span className="mr-1 text-[11px] leading-[14px] font-medium text-muted-ink">
          Your booking page
          <b className="block text-[13px] font-semibold text-[#18171d]">{BOOKING_LINK}</b>
        </span>
        <button
          type="button"
          className="h-[34px] rounded-full border border-line px-3.5 text-[13px] font-semibold"
          onClick={() =>
            navigator.clipboard.writeText(BOOKING_LINK).then(() => notify({ message: "Booking link copied" }))
          }
        >
          Copy
        </button>
        <button
          type="button"
          className="flex h-[34px] items-center gap-2 rounded-full bg-[#18171d] px-3.5 text-[13px] font-semibold text-white"
          onClick={() => notify({ message: "The public booking page isn't part of this design" })}
        >
          <ArrowUpRight className="size-3.5" />
          Open
        </button>
      </div>

      <TimeOffDialog
        open={adding}
        existing={draft.timeOff}
        onClose={() => setAdding(false)}
        onAdd={(item) => {
          setDraft({ ...draft, timeOff: [...draft.timeOff, item] });
          setAdding(false);
        }}
      />

      <Modal open={!!leaving} onClose={() => setLeaving(null)} className="w-[440px] p-6 pb-[22px]">
        <Dialog.Title className="text-lg leading-6 font-semibold">Save changes to availability?</Dialog.Title>
        <Dialog.Description className="mt-3 text-sm leading-[21px] text-muted-ink">
          {leaving?.toTab
            ? "You changed your weekly hours. Save them before you switch to Pricing, or they’ll be lost."
            : "You changed your weekly hours. If you leave now, these changes won’t be saved."}
        </Dialog.Description>
        <div className="mt-[15px] grid grid-cols-2 gap-2.5 text-sm font-semibold">
          <button
            type="button"
            className="h-[41px] rounded-[10px] border border-line"
            onClick={() => {
              setDraft(saved);
              guardRef.current = null;
              leaving!.proceed();
              setLeaving(null);
            }}
          >
            Discard
          </button>
          <button type="button" className="h-[41px] rounded-[10px] bg-[#18171d] text-white" onClick={saveThenLeave}>
            {leaving?.toTab ? "Save availability" : "Save and leave"}
          </button>
        </div>
        <button
          type="button"
          className="mx-auto mt-[15px] block text-[13px] font-semibold"
          onClick={() => setLeaving(null)}
        >
          {leaving?.toTab ? "Stay on Availability" : "Keep editing"}
        </button>
      </Modal>
    </div>
  );
}

function TimeOffRow({ item, onRemove }: { item: TimeOff; onRemove: () => void }) {
  const part = (date: string, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-US", { ...options, timeZone: "UTC" }).format(new Date(date));
  const from = part(item.from, { day: "numeric" });
  const to = part(item.to, { day: "numeric" });
  return (
    <li className="flex h-[55px] items-center gap-3.5 rounded-[10px] bg-[#f5f6f9] px-3.5">
      <span className="min-w-10 text-center leading-4">
        <span className="block text-[10px] font-semibold text-[#8a8a96] uppercase">
          {part(item.from, { month: "short" })}
        </span>
        <b className="text-[15px] font-semibold">{item.from === item.to ? from : `${from}–${to}`}</b>
      </span>
      <span className="min-w-0">
        <b className="block truncate text-[13px] font-semibold">{item.note}</b>
        <span className="block text-xs text-muted-ink">Unavailable all day</span>
      </span>
      <button type="button" aria-label={`Remove ${item.note}`} className="ml-auto" onClick={onRemove}>
        <X className="size-3.5 text-muted-ink" />
      </button>
    </li>
  );
}
