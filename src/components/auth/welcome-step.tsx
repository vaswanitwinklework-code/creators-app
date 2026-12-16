"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Mail, Smartphone } from "lucide-react";
import { Dialog } from "radix-ui";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { emailSchema, phoneSchema } from "@/lib/validation";
import { checkEmail } from "@/server/auth-actions";
import { FieldError } from "./shared";

export type Method = "email" | "phone";

type Props = {
  method: Method;
  defaultValue: string;
  onMethodChange: (method: Method) => void;
  onEmail: (email: string, exists: boolean) => void;
  onPhone: (phone: string) => void;
  onSocial: () => void;
  onFilled: (filled: boolean) => void;
};

export function WelcomeStep({ method, defaultValue, onMethodChange, onEmail, onPhone, onSocial, onFilled }: Props) {
  const isEmail = method === "email";
  return (
    <>
      <div className="px-6 pt-8 pb-6 sm:px-12 sm:pt-12 sm:pb-8">
        <div
          aria-hidden
          className="mx-auto size-[72px] rounded-full bg-[repeating-conic-gradient(#e9e9eb_0_25%,#f7f7f8_0_50%)] bg-[length:8px_8px]"
        />
        <Dialog.Title className="mt-6 text-center text-xl leading-7 font-semibold">
          Welcome to Creators.app
        </Dialog.Title>
        <Dialog.Description className="mt-1 text-center text-base leading-6 text-muted-ink">
          Please sign in or sign up below.
        </Dialog.Description>

        <div className="mt-6 flex items-center justify-between text-base leading-6 font-medium">
          <label htmlFor="identifier">{isEmail ? "Email" : "Mobile number"}</label>
          <button
            type="button"
            onClick={() => onMethodChange(isEmail ? "phone" : "email")}
            className="flex items-center gap-2 text-muted-ink hover:text-ink"
          >
            {isEmail ? <Smartphone className="size-3.5" /> : <Mail className="size-3.5" />}
            {isEmail ? "Use Mobile Number" : "Use Email"}
          </button>
        </div>

        {isEmail ? (
          <EmailForm defaultValue={defaultValue} onSubmit={onEmail} onFilled={onFilled} />
        ) : (
          <PhoneForm onSubmit={onPhone} />
        )}
      </div>

      {isEmail && (
        <div className="space-y-3 border-t border-line px-6 pt-6 pb-8 sm:px-12 sm:pt-8 sm:pb-12">
          <Button variant="social" onClick={onSocial}>
            <GoogleIcon />
            Sign in with Google
          </Button>
          <Button variant="social" onClick={onSocial}>
            <AppleIcon />
            Sign in with Apple
          </Button>
        </div>
      )}
    </>
  );
}

function EmailForm({
  defaultValue,
  onSubmit,
  onFilled,
}: {
  defaultValue: string;
  onSubmit: Props["onEmail"];
  onFilled: Props["onFilled"];
}) {
  const { register, handleSubmit, control, formState } = useForm({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: defaultValue },
  });
  const value = useWatch({ control, name: "email" });
  const check = useMutation({ mutationFn: checkEmail });
  const error = formState.errors.email?.message;
  const filled = emailSchema.safeParse({ email: value }).success;
  useEffect(() => onFilled(filled), [filled, onFilled]);

  return (
    <form
      noValidate
      className="mt-6"
      onSubmit={handleSubmit(async ({ email }) => {
        const { exists } = await check.mutateAsync(email);
        onSubmit(email, exists);
      })}
    >
      <Input
        id="identifier"
        type="email"
        autoComplete="email"
        placeholder="you@email.com"
        aria-invalid={!!error}
        aria-describedby={error ? "identifier-error" : undefined}
        {...register("email")}
      />
      <FieldError id="identifier-error" message={error} className="mt-2" />
      <Button type="submit" className="mt-6" disabled={!value || check.isPending}>
        Continue with Email
      </Button>
    </form>
  );
}

function PhoneForm({ onSubmit }: { onSubmit: Props["onPhone"] }) {
  const { register, handleSubmit, control, formState } = useForm({
    resolver: zodResolver(phoneSchema),
    defaultValues: { phone: "" },
  });
  const value = useWatch({ control, name: "phone" });
  const error = formState.errors.phone?.message;

  return (
    <form noValidate className="mt-6" onSubmit={handleSubmit(({ phone }) => onSubmit(phone))}>
      <Input
        id="identifier"
        type="tel"
        autoComplete="tel"
        placeholder="+91 00000 00000"
        aria-invalid={!!error}
        aria-describedby={error ? "identifier-error" : undefined}
        {...register("phone")}
      />
      <FieldError id="identifier-error" message={error} className="mt-2" />
      <Button type="submit" className="mt-6" disabled={!value}>
        Send Code
      </Button>
    </form>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="size-5" aria-hidden>
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.1 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.4-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"
      />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 text-black" fill="currentColor" aria-hidden>
      <path d="M16.4 12.7c0-2.5 2-3.7 2.1-3.8-1.2-1.7-3-1.9-3.6-2-1.5-.2-3 .9-3.800.9s-2-.9-3.200-.9c-1.700 0-3.200 1-4 2.500-1.700 3-.4 7.400 1.2 9.800.8 1.200 1.800 2.500 3 2.400 1.200 0 1.700-.8 3.100-.8s1.900.8 3.200.8 2.200-1.200 3-2.400c.9-1.400 1.300-2.700 1.300-2.800 0 0-2.3-.9-2.3-3.700zM14 5.300c.7-.8 1.100-2 1-3.100-1 0-2.200.7-2.900 1.500-.6.700-1.200 1.900-1 3 1.100.1 2.200-.6 2.900-1.400z" />
    </svg>
  );
}
