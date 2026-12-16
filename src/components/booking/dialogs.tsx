"use client";

import { CalendarDays, Clock, Phone, Video, Wallet } from "lucide-react";
import { Dialog } from "radix-ui";
import { useState } from "react";
import { Tick } from "@/components/availability/weekly-hours";
import { CloseButton, Modal } from "@/components/ui/modal";
import type { Booking } from "@/lib/booking-data";
import { cn } from "@/lib/utils";

const firstName = (name: string) => name.split(" ")[0];

export function DetailsPanel({
  booking,
  onClose,
  onAccept,
  onDecline,
}: {
  booking: Booking | null;
  onClose: () => void;
  onAccept: (b: Booking) => void;
  onDecline: (b: Booking) => void;
}) {
  const request = booking?.status === "request";
  return (
    <Modal
      open={!!booking}
      onClose={onClose}
      overlayClassName="bg-black/20"
      className="top-0 right-0 left-auto flex h-dvh max-h-dvh w-[499px] max-w-full translate-x-0 translate-y-0 flex-col rounded-l-2xl rounded-r-none p-7 pb-[25px] sm:pb-[25px]"
    >
      {booking && (
        <>
          <div className="flex gap-4 border-b border-line pb-5">
            <span className="grid size-[52px] shrink-0 place-items-center rounded-full bg-[#f5f6f9] text-lg font-semibold">
              {booking.name[0]}
            </span>
            <div className="pt-[3px]">
              <Dialog.Title className="text-[19px] leading-6 font-semibold text-primary">{booking.name}</Dialog.Title>
              <Dialog.Description className="mt-0.5 text-[13px] text-muted-ink">
                {booking.handle}
                {booking.id === "priya" && " · Fan since Aug 2026"}
              </Dialog.Description>
              <div className="mt-[3px] flex gap-1.5 text-[11px] font-medium">
                {booking.history && (
                  <span className="rounded-full bg-[#f5f6f9] px-2.5 py-1 text-ink">{booking.history}</span>
                )}
                {request && <RespondChip value={booking.respondIn!} />}
              </div>
            </div>
          </div>
          <CloseButton className="sm:top-[33px]" />

          <dl className="mt-5 space-y-3.5">
            <Row
              icon={booking.type === "Video" ? Video : Phone}
              label="Call"
              value={`${booking.type} call · ${booking.minutes} min`}
            />
            <Row
              icon={CalendarDays}
              label="When"
              value={`${booking.date} · ${booking.time} IST`}
              hint={
                request && booking.clash
                  ? "1 other request for this time — the first one you accept gets the slot"
                  : undefined
              }
            />
            <Row
              icon={Wallet}
              label="Payment"
              value={`${booking.price} paid`}
              hint={
                request
                  ? `Held safely until you accept. Refunded to ${firstName(booking.name)} automatically if you decline.`
                  : undefined
              }
            />
          </dl>

          {booking.message && (
            <div className="mt-5 rounded-xl bg-[#f5f6f9] px-4 py-[13px]">
              <p className="text-xs font-semibold text-muted-ink">Message from {firstName(booking.name)}</p>
              <p className="mt-2 text-sm leading-[21px]">
                “{booking.message}
                {booking.id === "priya" && " I’d love tips on building a morning habit."}”
              </p>
            </div>
          )}

          {request && (
            <div className="mt-auto flex justify-end gap-2.5 border-t border-line pt-4 text-[13px] font-semibold">
              <button
                type="button"
                className="h-[41px] rounded-[10px] border border-[#d94848] px-[19px] text-sm text-[#d94848]"
                onClick={() => onDecline(booking)}
              >
                Decline
              </button>
              <button
                type="button"
                className="h-[41px] rounded-[10px] bg-[#18171d] px-[18px] text-white"
                onClick={() => onAccept(booking)}
              >
                Accept
              </button>
            </div>
          )}
        </>
      )}
    </Modal>
  );
}

function Row({ icon: Icon, label, value, hint }: { icon: typeof Video; label: string; value: string; hint?: string }) {
  return (
    <div className="flex gap-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#f5f6f9]">
        <Icon className="size-3.5" strokeWidth={1.5} />
      </span>
      <div>
        <dt className="text-xs text-muted-ink">{label}</dt>
        <dd className="text-sm font-semibold">{value}</dd>
        {hint && <dd className="mt-0.5 text-xs leading-[17px] text-[#8a8a96]">{hint}</dd>}
      </div>
    </div>
  );
}

export function RespondChip({ value }: { value: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fff4e5] px-2.5 py-1 text-[11px] font-medium text-[#b06810]">
      <Clock className="size-2.5" />
      Respond in {value}
    </span>
  );
}

const REASONS = ["I’m not available then", "Not something I offer", "Fully booked this week", "Other"];

export function DeclineDialog({
  booking,
  onClose,
  onConfirm,
}: {
  booking: Booking | null;
  onClose: () => void;
  onConfirm: (b: Booking) => void;
}) {
  return (
    <Modal open={!!booking} onClose={onClose} className="top-[calc(50%+6px)]">
      {booking && <DeclineForm booking={booking} onClose={onClose} onConfirm={onConfirm} />}
    </Modal>
  );
}

function DeclineForm({
  booking,
  onClose,
  onConfirm,
}: {
  booking: Booking;
  onClose: () => void;
  onConfirm: (b: Booking) => void;
}) {
  const [reason, setReason] = useState(REASONS[0]);
  const [message, setMessage] = useState("");
  const [sendLink, setSendLink] = useState(true);
  const name = firstName(booking.name);
  return (
    <>
      <Dialog.Title className="pt-0.5 pr-8 text-[19px] leading-6 font-semibold text-primary">
        Decline {name}’s request?
      </Dialog.Title>
      <Dialog.Description className="mt-0.5 text-[13px] text-muted-ink">
        {booking.date} · {booking.time.split(" – ")[0]} PM · {booking.type} · {booking.minutes} min · {booking.price}
      </Dialog.Description>
      <CloseButton className="top-10" />

      <p className="mt-[15px] text-[13px] font-semibold text-ink">Reason</p>
      <div role="radiogroup" aria-label="Reason" className="mt-2 flex flex-wrap gap-2 text-[13px]">
        {REASONS.map((r) => (
          <button
            key={r}
            type="button"
            role="radio"
            aria-checked={r === reason}
            onClick={() => setReason(r)}
            className={cn(
              "h-[32px] rounded-full border border-line px-3 font-medium text-ink",
              r === reason && "border-[#18171d] bg-[#18171d] text-white",
            )}
          >
            {r}
          </button>
        ))}
      </div>

      <label htmlFor="decline-message" className="mt-[18px] block text-[13px] font-semibold text-ink">
        Message for {name} <span className="ml-1 font-normal text-[#8a8a96]">(optional)</span>
      </label>
      <p className="mt-1 text-xs text-muted-ink">{name} will see this. A short note on why helps.</p>
      <div className="relative mt-1.5">
        <textarea
          id="decline-message"
          value={message}
          maxLength={300}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={`e.g. “So sorry ${name}, I’m travelling that day — would love to chat another time!”`}
          className="block h-[91px] w-full resize-none rounded-[10px] border border-line px-4 pt-3 pb-6 text-sm leading-[21px] outline-none focus:border-2 focus:border-[#18171d]"
        />
        <span className="absolute right-4 bottom-2.5 text-[11px] text-[#8a8a96]">{message.length} / 300</span>
      </div>

      <div className="mt-[19px] flex gap-2.5">
        <Tick label="Send my booking link" checked={sendLink} onCheckedChange={(v) => setSendLink(!!v)} />
        <div className="text-[13px]">
          <p className="font-semibold">Send my booking link so {name} can pick another time</p>
          <p className="text-xs text-muted-ink">They’ll see your open times for the next 30 days.</p>
        </div>
      </div>

      <p className="mt-5 flex h-[37px] items-center gap-2 rounded-lg bg-[#f5f6f9] px-3 text-xs text-muted-ink">
        <Wallet className="size-3.5" strokeWidth={1.5} />
        {name} gets {booking.possessive ?? "their"} {booking.price} back automatically. The slot opens up for others.
      </p>

      <div className="mt-[18px] flex justify-end gap-2.5 text-[13px] font-semibold">
        <button type="button" className="h-[41px] rounded-[10px] border border-line px-[22px]" onClick={onClose}>
          Cancel
        </button>
        <button
          type="button"
          className="h-[41px] rounded-[10px] bg-[#d94848] px-[18px] text-sm text-white"
          onClick={() => onConfirm(booking)}
        >
          Decline request
        </button>
      </div>
    </>
  );
}

export function ConfirmCancel({
  open,
  title,
  body,
  confirmLabel,
  onClose,
  onConfirm,
}: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <Modal open={open} onClose={onClose} className="w-[440px] p-6">
      <Dialog.Title className="text-lg font-semibold">{title}</Dialog.Title>
      <Dialog.Description className="mt-3 text-sm leading-[21px] text-muted-ink">{body}</Dialog.Description>
      <div className="mt-[15px] grid grid-cols-2 gap-2.5 text-sm font-semibold">
        <button type="button" className="h-[41px] rounded-[10px] border border-line" onClick={onClose}>
          Keep
        </button>
        <button type="button" className="h-[41px] rounded-[10px] bg-[#d94848] text-white" onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
