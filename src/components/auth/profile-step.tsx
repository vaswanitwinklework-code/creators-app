"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Plus, User } from "lucide-react";
import { Dialog } from "radix-ui";
import { useRef, useState, type ComponentProps } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { photoError, profileSchema, type ProfileValues } from "@/lib/validation";
import { checkUsername } from "@/server/auth-actions";
import { PhotoDialog, type PhotoState } from "./photo-dialog";
import { FieldError } from "./shared";

function Field({ label, id, ...props }: ComponentProps<typeof Input> & { label: string; id: string }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13px] leading-4 font-medium text-muted-ink">
        {label}
      </label>
      <Input id={id} {...props} />
    </div>
  );
}

export function ProfileStep({ onDone }: { onDone: (values: ProfileValues) => void }) {
  const { register, handleSubmit, control, setValue, formState } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { firstName: "", lastName: "", username: "" },
  });
  const values = useWatch({ control });
  const fileInput = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [pending, setPending] = useState<PhotoState>(null);
  const [photoMessage, setPhotoMessage] = useState<string>();
  const [taken, setTaken] = useState<{ username: string; suggestions: string[] }>();
  const check = useMutation({ mutationFn: (v: ProfileValues) => checkUsername(v.username, v.lastName) });

  const complete = !!(values.firstName && values.lastName && values.username);
  const usernameTaken = taken?.username === values.username;
  const usernameError = usernameTaken ? "This username is already taken." : formState.errors.username?.message;

  function readPhoto(file: File) {
    const reader = new FileReader();
    reader.onload = () => setPending({ kind: "crop", src: String(reader.result), file });
    reader.onerror = () => setPending({ kind: "failed", file });
    reader.readAsDataURL(file);
  }

  return (
    <form
      noValidate
      className="px-6 py-8 font-inter sm:px-10 sm:py-12"
      onSubmit={handleSubmit(async (data) => {
        if (!photo) return setPhotoMessage("A profile photo is required");
        const result = await check.mutateAsync(data);
        if (result.available) onDone(data);
        else setTaken({ username: data.username, suggestions: result.suggestions });
      })}
    >
      <Dialog.Title className="text-center text-2xl leading-9 font-bold sm:text-[28px]">
        Complete your profile
      </Dialog.Title>
      <Dialog.Description className="mt-[22px] text-center text-sm leading-5 text-muted-ink">
        This is how fans will see you.
      </Dialog.Description>

      <input
        ref={fileInput}
        type="file"
        accept="image/png,image/jpeg"
        aria-label="Profile photo"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          const problem = photoError(file);
          setPhotoMessage(problem ?? undefined);
          if (!problem) readPhoto(file);
        }}
      />
      <div className="mt-[22px] flex flex-col items-center">
        {photo ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- cropped data URL */}
            <img src={photo} alt="Your profile" className="size-[85px] rounded-full" />
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              className="mt-3 text-[13px] leading-4 font-medium text-muted-ink underline"
            >
              Replace Photo
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            aria-label="Upload photo"
            className={cn(
              "relative grid size-[90px] place-items-center rounded-full bg-[#d9d9d9] text-[#808080]",
              photoMessage && "ring-2 ring-[#e5484d]",
            )}
          >
            <User className="size-11" strokeWidth={1.75} />
            <span className="absolute -right-1 -bottom-0.5 grid size-[22px] place-items-center rounded-full bg-ink text-white">
              <Plus className="size-3" strokeWidth={3} />
            </span>
          </button>
        )}
        <FieldError message={photoMessage} className="mt-6 text-[#9c2226]" />
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <Field
          id="firstName"
          label="First Name"
          placeholder="First name"
          autoComplete="given-name"
          {...register("firstName")}
        />
        <Field
          id="lastName"
          label="Last Name"
          placeholder="Last name"
          autoComplete="family-name"
          {...register("lastName")}
        />
      </div>
      <div className="mt-6">
        <Field
          id="username"
          label="Username"
          placeholder="Choose a username"
          autoCapitalize="none"
          autoComplete="username"
          aria-invalid={!!usernameError}
          {...register("username", { setValueAs: (v: string) => v.toLowerCase() })}
        />
        <FieldError message={usernameError} className="mt-1.5" />
        {taken && usernameTaken && (
          <div className="mt-1.5 flex flex-wrap items-start gap-2 text-xs">
            <span className="mr-0.5 text-[#73737a]">Try:</span>
            {taken.suggestions.map((name) => (
              <button
                key={name}
                type="button"
                className="h-[23px] rounded-full bg-[#f1f1f4] px-2.5"
                onClick={() => setValue("username", name, { shouldValidate: true })}
              >
                {name}
              </button>
            ))}
          </div>
        )}
      </div>

      <p className="mt-6 text-center text-xs leading-4 break-all text-[#6c6c77]">
        creators.app/{values.username?.toLowerCase() || "username"}
      </p>
      <Button
        type="submit"
        className={cn(
          "mt-6",
          photo && "bg-brand hover:bg-brand/90",
          !photo && photoMessage && "bg-[#898a94] hover:bg-[#898a94]",
        )}
        disabled={!complete || check.isPending}
      >
        Continue
      </Button>

      <PhotoDialog
        state={pending}
        onCancel={() => setPending(null)}
        onSave={(url) => {
          setPhoto(url);
          setPhotoMessage(undefined);
          setPending(null);
        }}
        onFail={() => setPending((p) => p && { kind: "failed", file: p.file })}
        onRetry={readPhoto}
      />
    </form>
  );
}
