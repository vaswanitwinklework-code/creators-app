"use client";

import { useMutation } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { verifyOtp } from "@/server/auth-actions";
import { BackButton, FieldError, StepHeading } from "./shared";

const LENGTH = 6;
const RESEND_SECONDS = 30;

export function OtpStep({ phone, onBack, onSuccess }: { phone: string; onBack: () => void; onSuccess: () => void }) {
  const [digits, setDigits] = useState<string[]>(Array(LENGTH).fill(""));
  const [invalid, setInvalid] = useState(false);
  const [seconds, setSeconds] = useState(RESEND_SECONDS);
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  const verify = useMutation({ mutationFn: verifyOtp });
  const code = digits.join("");

  useEffect(() => {
    if (seconds === 0) return;
    const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  // Handles typing, pasting and SMS autofill: spread the digits from `index` onwards.
  function fill(index: number, raw: string) {
    const incoming = raw.replace(/\D/g, "");
    const next = [...digits];
    if (!incoming) next[index] = "";
    incoming
      .slice(0, LENGTH - index)
      .split("")
      .forEach((d, i) => (next[index + i] = d));
    setDigits(next);
    setInvalid(false);
    if (incoming) boxes.current[Math.min(index + incoming.length, LENGTH - 1)]?.focus();
  }

  return (
    <form
      className="p-6 sm:p-12"
      onSubmit={async (e) => {
        e.preventDefault();
        const { ok } = await verify.mutateAsync(code);
        if (ok) onSuccess();
        else setInvalid(true);
      }}
    >
      <BackButton onClick={onBack} />
      <StepHeading title="Enter verification code" description={`We sent a 6-digit code to ${phone}.`} />
      <div className="mt-6 flex justify-between gap-2">
        {digits.map((digit, i) => (
          <input
            key={i}
            ref={(el) => {
              boxes.current[i] = el;
            }}
            value={digit}
            inputMode="numeric"
            autoComplete={i === 0 ? "one-time-code" : "off"}
            aria-label={`Digit ${i + 1}`}
            aria-invalid={invalid}
            onFocus={(e) => e.target.select()}
            onChange={(e) => {
              const typed = e.target.value;
              // Typing over a filled box yields two characters; keep the new one.
              fill(i, digit && typed.length === 2 ? typed.replace(digit, "") : typed);
            }}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && !digit && i > 0) boxes.current[i - 1]?.focus();
            }}
            className={cn(
              "size-14 min-w-0 rounded-lg border border-line text-center text-xl font-medium outline-none focus:border-primary",
              invalid && "border-danger text-danger focus:border-danger",
            )}
          />
        ))}
      </div>
      <FieldError message={invalid ? "That code didn't match. Try again." : undefined} className="mt-6" />
      <p className="mt-6 text-center text-xs leading-4 text-muted-ink">
        Didn&apos;t get a code?{" "}
        {seconds > 0 ? (
          <span className="text-ink">Resend in 00:{String(seconds).padStart(2, "0")}</span>
        ) : (
          <button type="button" className="font-semibold text-ink" onClick={() => setSeconds(RESEND_SECONDS)}>
            Resend
          </button>
        )}
      </p>
      <Button type="submit" className="mt-6" disabled={code.length < LENGTH || verify.isPending}>
        Verify
      </Button>
    </form>
  );
}
