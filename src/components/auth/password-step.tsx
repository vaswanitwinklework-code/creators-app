"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Eye, EyeOff } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loginSchema, newPasswordSchema } from "@/lib/validation";
import { login } from "@/server/auth-actions";
import { BackButton, EmailChip, FieldError, StepHeading } from "./shared";

function PasswordInput(props: ComponentProps<typeof Input>) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <div className="relative mt-6">
      <Input {...props} type={visible ? "text" : "password"} className="pr-14" />
      <button
        type="button"
        onClick={() => setVisible(!visible)}
        aria-label={visible ? "Hide password" : "Show password"}
        className="absolute top-1/2 right-4 -translate-y-1/2"
      >
        <Icon className="size-5" strokeWidth={1.5} />
      </button>
    </div>
  );
}

type Props = { email: string; onBack: () => void; onSuccess: () => void };

export function LoginStep({ email, onBack, onSuccess, onForgot }: Props & { onForgot: () => void }) {
  const { register, handleSubmit, control, setError, clearErrors, formState } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { password: "" },
  });
  const value = useWatch({ control, name: "password" });
  const attempt = useMutation({ mutationFn: (password: string) => login(email, password) });
  const error = formState.errors.password?.message;

  return (
    <form
      noValidate
      className="p-6 sm:p-12"
      onSubmit={handleSubmit(async ({ password }) => {
        const { ok } = await attempt.mutateAsync(password);
        if (ok) onSuccess();
        else setError("password", { message: "Incorrect password. Try again or reset it." });
      })}
    >
      <BackButton onClick={onBack} />
      <EmailChip email={email} onEdit={onBack} />
      <StepHeading title="Enter your password" description="Welcome back! Enter your password to continue." />
      <PasswordInput
        aria-label="Password"
        autoComplete="current-password"
        placeholder="Enter your password"
        aria-invalid={!!error}
        {...register("password", { onChange: () => clearErrors("password") })}
      />
      <FieldError message={error} className="mt-2" />
      <div className="mt-2 flex justify-end">
        <button type="button" onClick={onForgot} className="text-base leading-6 font-semibold text-primary">
          Forgot password?
        </button>
      </div>
      <Button type="submit" className="mt-6" disabled={!value || attempt.isPending}>
        Log In
      </Button>
    </form>
  );
}

export function CreatePasswordStep({ email, onBack, onSuccess }: Props) {
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(newPasswordSchema),
    mode: "onTouched",
    defaultValues: { password: "" },
  });
  const error = formState.errors.password?.message;

  return (
    <form noValidate className="p-6 sm:p-12" onSubmit={handleSubmit(onSuccess)}>
      <BackButton onClick={onBack} />
      <EmailChip email={email} onEdit={onBack} />
      <StepHeading title="Create a password" description="You're creating a new Creators.app account." />
      <PasswordInput
        aria-label="Password"
        autoComplete="new-password"
        placeholder="Create a password"
        aria-invalid={!!error}
        {...register("password")}
      />
      {error ? (
        <FieldError message={error} className="mt-3" />
      ) : (
        <p className="mt-3 text-xs leading-4 text-muted-ink">
          Use 8+ characters with a mix of letters, numbers &amp; symbols.
        </p>
      )}
      <Button type="submit" className="mt-6" disabled={!formState.isValid}>
        Create Account
      </Button>
    </form>
  );
}
