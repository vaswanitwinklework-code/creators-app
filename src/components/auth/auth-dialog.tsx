"use client";

import { useRouter } from "next/navigation";
import { Dialog } from "radix-ui";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { OtpStep } from "./otp-step";
import { CreatePasswordStep, LoginStep } from "./password-step";
import { ProfileStep } from "./profile-step";
import { InboxStep, ResetStep } from "./reset-steps";
import { WelcomeStep, type Method } from "./welcome-step";

type Step = "welcome" | "login" | "create" | "reset" | "inbox" | "otp" | "profile";

// Card top of each step in the 1440×960 design frames, so the card doesn't move when errors appear.
const TOP: Record<Step | "phone" | "filled", string> = {
  welcome: "[--top:175px]",
  filled: "[--top:225px]",
  phone: "[--top:265px]",
  login: "[--top:251px]",
  create: "[--top:270px]",
  reset: "[--top:253px]",
  inbox: "[--top:253px]",
  otp: "[--top:287px]",
  profile: "[--top:222px]",
};

export function AuthDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <AuthFlow />
      </Dialog.Portal>
    </Dialog.Root>
  );
}

// Mounted only while the dialog is open, so closing it resets the flow.
function AuthFlow() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("welcome");
  const [method, setMethod] = useState<Method>("email");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [filled, setFilled] = useState(false);
  const toWelcome = () => setStep("welcome");
  const toProfile = () => setStep("profile");

  return (
    <>
      <Dialog.Overlay
        className={cn(
          "fixed inset-0",
          step === "welcome" ? "bg-white/75 backdrop-blur-[3px]" : "bg-white/70 backdrop-blur-[7px]",
        )}
      />
      <Dialog.Content
        onInteractOutside={(e) => step === "profile" && e.preventDefault()}
        aria-modal
        className={cn(
          "fixed top-1/2 left-1/2 max-h-[calc(100dvh-32px)] max-w-[calc(100vw-32px)] -translate-x-1/2 -translate-y-1/2 overflow-auto border border-line bg-white shadow-card outline-none",
          "[@media(min-height:900px)]:top-(--top) [@media(min-height:900px)]:max-h-[calc(100dvh-var(--top)-16px)] [@media(min-height:900px)]:translate-y-0",
          TOP[step !== "welcome" ? step : method === "phone" ? "phone" : filled ? "filled" : "welcome"],
          step === "profile" ? "w-[439px] rounded-2xl" : "w-[558px] rounded-3xl",
        )}
      >
        {step === "welcome" && (
          <WelcomeStep
            method={method}
            defaultValue={email}
            onMethodChange={setMethod}
            onEmail={(value, exists) => {
              setEmail(value);
              setStep(exists ? "login" : "create");
            }}
            onPhone={(value) => {
              setPhone(value);
              setStep("otp");
            }}
            onSocial={toProfile}
            onFilled={setFilled}
          />
        )}
        {step === "login" && (
          <LoginStep
            email={email}
            onBack={toWelcome}
            onForgot={() => setStep("inbox")}
            onSuccess={() => router.push("/bookings")}
          />
        )}
        {step === "create" && <CreatePasswordStep email={email} onBack={toWelcome} onSuccess={toProfile} />}
        {step === "reset" && (
          <ResetStep email={email} onBack={() => setStep("login")} onEdit={toWelcome} onSend={() => setStep("inbox")} />
        )}
        {step === "inbox" && (
          <InboxStep
            email={email}
            onBack={() => setStep("login")}
            onEdit={toWelcome}
            onResend={() => setStep("reset")}
          />
        )}
        {step === "otp" && <OtpStep phone={phone} onBack={toWelcome} onSuccess={toProfile} />}
        {step === "profile" && (
          <ProfileStep
            onDone={({ username }) => {
              sessionStorage.setItem("username", username);
              sessionStorage.setItem("firstTime", "1");
              router.push("/onboarding/website");
            }}
          />
        )}
      </Dialog.Content>
    </>
  );
}
