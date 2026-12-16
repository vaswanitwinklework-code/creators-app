"use client";

import {
  Bell,
  CalendarDays,
  Check,
  ChevronRight,
  Clock,
  Ellipsis,
  Handshake,
  Link2,
  ArrowUpRight,
  Phone,
  Radio,
  Sparkles,
  TrendingUp,
  Video,
  Wallet,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { DropdownMenu } from "radix-ui";
import { useState, useSyncExternalStore } from "react";
import { useToast } from "@/components/ui/toast";
import { BOOKING_LINK, type Booking } from "@/lib/booking-data";
import { useBookings, useCallState, type CallState } from "@/lib/store";
import { cn } from "@/lib/utils";
import { ConfirmCancel, DeclineDialog, DetailsPanel, RespondChip } from "./dialogs";

const TypeIcon = ({ type }: { type: Booking["type"] }) =>
  type === "Video" ? <Video className="size-3" strokeWidth={1.5} /> : <Phone className="size-3" strokeWidth={1.5} />;

const Avatar = ({ name, photo, className }: { name: string; photo?: string; className?: string }) =>
  photo ? (
    <Image src={photo} alt="" width={24} height={24} className={cn("size-6 shrink-0 rounded-full", className)} />
  ) : (
    <span
      className={cn(
        "grid size-6 shrink-0 place-items-center rounded-full bg-[#f5f6f9] text-[13px] font-semibold text-ink",
        className,
      )}
    >
      {name[0]}
    </span>
  );

const noSubscribe = () => () => {};

export function DashboardView() {
  // The design's "Cancel all" frame is this page without stats and photos.
  const compact = useSyncExternalStore(
    noSubscribe,
    () => new URLSearchParams(location.search).get("view") === "cancel-all",
    () => false,
  );
  const [bookings, setBookings] = useBookings();
  const call = useCallState();
  const notify = useToast();
  const [details, setDetails] = useState<Booking | null>(null);
  const [declining, setDeclining] = useState<Booking | null>(null);
  const [cancelling, setCancelling] = useState<Booking | "all" | null>(null);

  const requests = bookings.filter((b) => b.status === "request");
  const upcoming = bookings.filter((b) => b.status === "upcoming");
  // The design adds quotes and summary cards once a request has been declined.
  const declined = bookings.some((b) => b.status === "declined");
  const next = upcoming.find((b) => b.id === "kabir");
  // Behind the request panel and decline popup the design shows a fan-focused layout of this page.
  const focused = !!(details?.status === "request" || declining);
  const photos = call === "later" && !focused && !declined && !compact;

  function setStatus(ids: string[], status: Booking["status"], message: string) {
    const before = bookings;
    setBookings((all) => all.map((b) => (ids.includes(b.id) ? { ...b, status } : b)));
    notify({ message, undo: () => setBookings(() => before) });
  }

  const accept = (b: Booking) => {
    setDetails(null);
    setStatus([b.id], "upcoming", `Request accepted · ${b.name.split(" ")[0]} has been notified`);
  };

  return (
    <div className="px-4 pt-[35px] pb-24 lg:pr-10 lg:pl-[34px]">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[28px] leading-8 font-semibold text-primary">Bookings</h1>
          <p className="mt-1 text-sm text-muted-ink">
            Manage 1:1 call requests from fans and brands, and your upcoming calls.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/bookings/availability?tabs"
            className="flex h-[42px] items-center gap-2.5 rounded-[10px] border border-line px-[18px] text-sm font-semibold"
          >
            <CalendarDays className="size-3.5" />
            Manage availability &amp; Pricing
          </Link>
          {focused && (
            <span className="flex h-[42px] items-center gap-2.5 rounded-[10px] bg-[#18171d] px-[17px] text-sm font-semibold text-white">
              <Handshake className="size-3.5" />
              Schedule a brand call
            </span>
          )}
        </div>
      </header>

      {!focused && !compact && (
        <div
          className={cn(
            "mt-[30px] grid grid-cols-2 gap-3 border-b border-line pb-6 sm:gap-6 sm:pr-[7px] xl:grid-cols-4",
            declined && "mt-5",
          )}
        >
          {["Total live streams", "Total video calls", "Total audio calls", "Total bookings"].map((label) => (
            <div key={label} className="rounded-lg border border-line p-2 sm:h-[134px] sm:p-2.5">
              <div className="min-h-16 rounded-md bg-[#f5f5f5] px-2 py-2">
                <p className="flex items-center gap-2 text-xs text-[#757575] sm:text-[15px]">
                  <span className="grid size-[18px] place-items-center rounded bg-[#e8e2f5]">
                    <Radio className="size-3 text-[#6b4fa0]" />
                  </span>
                  {label}
                </p>
                <p className="pl-[22px] text-lg leading-6 font-semibold text-black">1,000</p>
              </div>
              <p className="mt-3 flex items-center gap-1.5 text-xs whitespace-nowrap text-[#8a8a96] sm:mt-[21px] sm:text-sm">
                <TrendingUp className="size-4 text-[#2f8f3f]" />
                <span className="text-[#2f8f3f]">+12</span>
                from last week
              </p>
            </div>
          ))}
        </div>
      )}

      <div
        className={cn(
          "mt-[30px] flex flex-col gap-[25px] xl:flex-row",
          declined && "mt-[22px]",
          focused && details && "mt-[23px]",
        )}
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between">
            {focused && (
              <div className="flex gap-1 rounded-xl border border-line p-1 text-[13px] font-semibold">
                <span className="grid h-[33px] place-items-center rounded-lg px-[18px] text-sm font-medium text-muted-ink">
                  Brands
                </span>
                <span className="grid h-[33px] place-items-center rounded-lg bg-[#18171d] px-[18px] text-sm text-white">
                  Fans
                </span>
              </div>
            )}
            <button
              type="button"
              className="ml-auto flex items-center gap-1 text-[13px] font-medium text-ink"
              onClick={() => notify({ message: "Past calls aren't part of this design yet" })}
            >
              Past calls <ChevronRight className="size-3.5" />
            </button>
          </div>

          <div
            className={cn(
              "mt-[22px] flex flex-wrap items-center justify-between gap-2",
              (declined || compact) && "mt-[17px]",
              focused && details && "mt-[21px]",
            )}
          >
            <SectionLabel count={requests.length}>NEEDS YOUR RESPONSE</SectionLabel>
            <p className="text-xs text-[#8a8a96]">Unanswered requests expire after 48h, or 2h before the call</p>
          </div>
          <ul className="mt-[13px] space-y-3">
            {requests.map((b) => (
              <li
                key={b.id}
                aria-label={`Request from ${b.name}`}
                className={cn(
                  "rounded-2xl border border-line p-4 sm:p-5",
                  details?.id === b.id && "border-2 border-[#18171d]",
                )}
              >
                <div className="flex justify-between gap-3">
                  <div>
                    <p className="flex flex-wrap items-center gap-2">
                      <Avatar name={b.name} photo={photos ? b.photo : undefined} />
                      <b className="text-[15px] leading-5 font-semibold">{b.name}</b>
                      <span className="ml-2 flex items-center gap-1.5 text-[11px] font-medium text-ink sm:ml-4">
                        <TypeIcon type={b.type} />
                        {b.type} · {b.minutes} min
                      </span>
                    </p>
                    <p className="mt-1 text-[13px] leading-4 text-muted-ink sm:mt-[3px] sm:pl-8">
                      {b.handle} · {b.history}
                    </p>
                  </div>
                  <div className="shrink-0 text-right whitespace-nowrap">
                    <b className="block text-[15px] leading-5 font-semibold">{b.price}</b>
                    <div className="mt-1">
                      <RespondChip value={b.respondIn!} />
                    </div>
                  </div>
                </div>
                <p className="mt-[11px] flex items-center gap-2 text-[13px] font-medium text-ink">
                  <CalendarDays className="size-3" />
                  {b.date} · {b.time}
                </p>
                {b.clash && call === "later" && (
                  <p
                    className={cn(
                      "mt-[7px] flex w-fit items-center gap-2 rounded-md px-2 py-0.5 text-[11px]",
                      photos && "bg-[#f5f6f9]",
                    )}
                  >
                    <Clock className="size-2.5" />1 other request for this time · the first one you accept gets the slot
                  </p>
                )}
                {(declined || focused) && <p className="mt-2 text-[13px] text-muted-ink">&quot;{b.message}&quot;</p>}
                <div className="mt-[15px] flex items-center justify-between">
                  <button
                    type="button"
                    className="flex items-center gap-1 text-[13px] font-medium text-ink"
                    onClick={() => setDetails(b)}
                  >
                    View details <ChevronRight className="size-3.5" />
                  </button>
                  <div className="flex gap-2.5 text-[13px] font-semibold">
                    <button
                      type="button"
                      className="h-[34px] rounded-[10px] border border-line px-3.5"
                      onClick={() => setDeclining(b)}
                    >
                      Decline
                    </button>
                    <button
                      type="button"
                      className="flex h-[34px] items-center gap-2 rounded-[10px] bg-[#18171d] px-3.5 text-white"
                      onClick={() => accept(b)}
                    >
                      {(declined || focused) && <Check className="size-3.5" />}
                      Accept
                    </button>
                  </div>
                </div>
              </li>
            ))}
            {!requests.length && <Empty>No requests waiting for you.</Empty>}
          </ul>

          <div className="mt-[22px]">
            <SectionLabel count={upcoming.length}>UPCOMING</SectionLabel>
          </div>
          <ul className="mt-[11px] rounded-2xl border border-line">
            {upcoming.map((b) => (
              <UpcomingRow
                key={b.id}
                photo={photos ? b.photo : undefined}
                booking={b}
                state={b.id === "kabir" ? call : null}
                onDetails={() => setDetails(b)}
                onCancel={() => setCancelling(b)}
              />
            ))}
            {!upcoming.length && <Empty>No upcoming calls.</Empty>}
          </ul>
          {upcoming.length > 0 && !declined && (
            <button
              type="button"
              className="mx-auto mt-[46px] block h-[47px] rounded-[10px] bg-[#e5484d] px-5 text-[13px] sm:relative sm:left-[19px] font-semibold text-white"
              onClick={() => setCancelling("all")}
            >
              Cancel all upcoming calls
            </button>
          )}
        </div>

        <aside className="space-y-4 xl:w-[339px] xl:shrink-0">
          {declined && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <Summary icon={Bell} label="Needs your response" value="03" note="2 from fans · 2 from brands" />
                <Summary icon={CalendarDays} label="Upcoming this week" value="05" note="Next: Today, 4:00 PM" />
              </div>
              <div className="rounded-2xl border border-line p-5">
                <p className="flex items-center gap-2 text-[13px] font-medium text-muted-ink">
                  <Wallet className="size-3.5" /> Earned from calls · Oct
                </p>
                <p className="mt-2 text-2xl font-semibold">₹24,300</p>
                <p className="mt-1.5 text-xs text-[#8a8a96]">+18% vs September</p>
              </div>
            </>
          )}
          {next && (
            <NextCall
              state={call}
              onJoin={() => notify({ message: "The call screen isn't part of this design yet" })}
            />
          )}
          <div className="flex h-[60px] items-center gap-3 rounded-xl border border-line px-4 text-[13px] font-medium">
            <Sparkles className="size-4 shrink-0" strokeWidth={1.5} />
            <p className="leading-[17px]">Your AI agent spoke with 2 brands — Zomato and Lenskart</p>
            <span className="ml-auto flex shrink-0 items-center gap-1 font-semibold">
              View all <ChevronRight className="size-3.5" />
            </span>
          </div>
          {focused && (
            <div className="rounded-2xl border border-line p-5">
              <p className="text-sm font-semibold">Your booking link</p>
              <p className="mt-2.5 text-xs leading-[17px] text-muted-ink">
                One link for everyone — bio, stories, emails, media kit. Fans and brands book from the same hours and
                tell us who they are when booking.
              </p>
              <div className="mt-3 flex h-[47px] items-center gap-2.5 rounded-[10px] bg-[#f5f6f9] pr-1.5 pl-3 text-[13px] font-semibold">
                <Link2 className="size-3.5 -rotate-45" strokeWidth={1.5} />
                {BOOKING_LINK}
                <span className="ml-auto grid h-[34px] place-items-center rounded-lg border border-line bg-white px-3.5">
                  Copy
                </span>
              </div>
              <p className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-ink">
                <ArrowUpRight className="size-3.5" />
                Preview booking page
              </p>
            </div>
          )}
        </aside>
      </div>

      <DetailsPanel
        booking={details}
        onClose={() => setDetails(null)}
        onAccept={accept}
        onDecline={(b) => {
          setDetails(null);
          setDeclining(b);
        }}
      />
      <DeclineDialog
        booking={declining}
        onClose={() => setDeclining(null)}
        onConfirm={(b) => {
          setDeclining(null);
          setStatus([b.id], "declined", `Request declined · ${b.name.split(" ")[0]} is refunded ${b.price}`);
        }}
      />
      <ConfirmCancel
        open={!!cancelling}
        title={cancelling === "all" ? "Cancel all upcoming calls?" : "Cancel this call?"}
        confirmLabel={cancelling === "all" ? "Cancel all calls" : "Cancel call"}
        body="Everyone affected is refunded and gets your booking link to pick another time."
        onClose={() => setCancelling(null)}
        onConfirm={() => {
          const ids = cancelling === "all" ? upcoming.map((b) => b.id) : [(cancelling as Booking).id];
          setCancelling(null);
          setStatus(
            ids,
            "cancelled",
            ids.length === 1 ? "Call cancelled and refunded" : `${ids.length} calls cancelled and refunded`,
          );
        }}
      />
    </div>
  );
}

function SectionLabel({ children, count }: { children: string; count: number }) {
  return (
    <h2 className="flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.04em] text-muted-ink">
      {children}
      <span className="grid h-[18px] min-w-[21px] place-items-center rounded-full bg-[#f5f6f9] text-[#18171d]">
        {count}
      </span>
    </h2>
  );
}

const Empty = ({ children }: { children: string }) => (
  <li className="list-none p-6 text-center text-[13px] text-muted-ink">{children}</li>
);

function Summary({
  icon: Icon,
  label,
  value,
  note,
}: {
  icon: typeof Bell;
  label: string;
  value: string;
  note: string;
}) {
  return (
    <div className="rounded-2xl border border-line p-3">
      <p className="flex items-center gap-2.5 text-[13px] leading-[17px] font-medium text-muted-ink">
        <Icon className="size-3.5 shrink-0" />
        {label}
      </p>
      <p className="mt-2.5 text-2xl font-semibold">{value}</p>
      <p className="mt-1.5 text-xs leading-4 text-[#8a8a96]">{note}</p>
    </div>
  );
}

function UpcomingRow({
  booking: b,
  photo,
  state,
  onDetails,
  onCancel,
}: {
  booking: Booking;
  photo?: string;
  state: CallState | null;
  onDetails: () => void;
  onCancel: () => void;
}) {
  const notify = useToast();
  const join = () => notify({ message: "The call screen isn't part of this design yet" });
  return (
    <li
      aria-label={`Call with ${b.name}`}
      className="flex min-h-[87px] flex-wrap items-center gap-x-3 gap-y-2 border-b border-line px-4 py-3 last:border-0 sm:h-[87px] sm:flex-nowrap sm:gap-4 sm:pr-7 sm:pl-5 sm:py-0"
    >
      <span
        className={cn(
          "grid h-[54px] w-14 shrink-0 place-content-center rounded-[10px] bg-[#f5f6f9] text-center",
          b.id === "kabir" && "bg-[#18171d] text-white",
        )}
      >
        <span
          className={cn("text-[10px] leading-4 font-semibold text-[#8a8a96]", b.id === "kabir" && "text-[#c8c7d0]")}
        >
          {b.day?.label}
        </span>
        <b className={cn("text-lg leading-5 font-semibold text-primary", b.id === "kabir" && "text-white")}>
          {b.day?.number}
        </b>
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <Avatar name={b.name} photo={photo} />
          {b.name}
        </p>
        <p className="mt-[3px] flex items-center gap-1.5 text-[13px] leading-4 text-muted-ink sm:truncate sm:pl-8">
          <TypeIcon type={b.type} />
          {b.time} · {b.type} · {b.minutes} min · {b.price}
        </p>
      </div>
      <div className="flex w-full shrink-0 items-center justify-end gap-3 text-[13px] font-semibold sm:ml-auto sm:w-auto sm:gap-4">
        {state === "later" && (
          <span className="flex items-center gap-1.5 text-xs font-medium text-ink sm:mr-[17px]">
            <Clock className="size-3" /> Starts in 2h 15m
          </span>
        )}
        {state === "soon" && (
          <span className="flex h-7 items-center gap-1.5 rounded-full bg-[#e8f7ee] px-2.5 text-xs font-medium text-[#2e9260]">
            <Clock className="size-3" /> Starts in 8 min
          </span>
        )}
        {state === "live" && (
          <span className="rounded-full bg-[#fdeaea] px-2.5 py-1.5 text-xs font-medium text-[#d94848]">● Live</span>
        )}
        {(state === "soon" || state === "live") && (
          <button
            type="button"
            onClick={join}
            className={cn(
              "flex h-[34px] items-center gap-2 rounded-[10px] bg-[#18171d] px-3.5 text-white",
              state === "live" && "bg-[#d94848]",
            )}
          >
            <Video className="size-3.5" /> {state === "live" ? "Join now" : "Join"}
          </button>
        )}
        {state === null && (
          <button
            type="button"
            className="h-[34px] rounded-[10px] border border-line px-3.5 sm:mr-1.5"
            onClick={onDetails}
          >
            Details
          </button>
        )}
        <DropdownMenu.Root>
          <DropdownMenu.Trigger aria-label={`More options for ${b.name}`} className="px-0.5">
            <Ellipsis className="size-4" />
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              align="end"
              className="z-30 rounded-xl border border-line bg-white p-1.5 text-[13px] shadow-modal"
            >
              <DropdownMenu.Item
                className="cursor-pointer rounded-lg px-3 py-1.5 outline-none data-[highlighted]:bg-[#f3f2f0]"
                onSelect={onDetails}
              >
                View details
              </DropdownMenu.Item>
              <DropdownMenu.Item
                className="cursor-pointer rounded-lg px-3 py-1.5 text-[#d94848] outline-none data-[highlighted]:bg-[#fdeaea]"
                onSelect={onCancel}
              >
                Cancel call
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </li>
  );
}

const NEXT_CALL = {
  later: {
    tag: "Next call",
    when: "in 2h 15m",
    button: "Opens at 3:50 PM",
    note: "You can join 10 minutes before the call.",
  },
  soon: {
    tag: "Next call",
    when: "in 8 min",
    button: "Join call",
    note: "Check your camera and mic in the lobby before Kabir joins.",
  },
  live: { tag: "Live now", when: "Started 2 min ago", button: "Join now", note: "Kabir is waiting for you." },
};

function NextCall({ state, onJoin }: { state: CallState; onJoin: () => void }) {
  const copy = NEXT_CALL[state];
  return (
    <section aria-label="Next call" className="rounded-2xl bg-[#18171d] p-5 text-white">
      <div className="flex items-center justify-between text-xs font-medium text-[#c8c7d0]">
        <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px]">{copy.tag}</span>
        {copy.when}
      </div>
      <div className="mt-3.5 flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-full bg-white/10 text-[15px] font-semibold">K</span>
        <p className="text-xs leading-[18px] text-[#c8c7d0]">
          <b className="block text-sm font-semibold text-white">Kabir Singh</b>
          Today · 4:00 PM · Video · 30 min
        </p>
      </div>
      <button
        type="button"
        disabled={state === "later"}
        onClick={onJoin}
        className={cn(
          "mt-3.5 h-[33px] w-full rounded-lg bg-white text-[13px] font-semibold text-[#18171d]",
          state === "later" && "bg-white/10 text-white/70",
          state === "live" && "bg-[#d94848] text-white",
        )}
      >
        {copy.button}
      </button>
      <p className="mt-3.5 text-[11px] text-white/50">{copy.note}</p>
    </section>
  );
}
