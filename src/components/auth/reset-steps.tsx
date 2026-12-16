import { Button } from "@/components/ui/button";
import { BackButton, EmailChip, StepHeading } from "./shared";

type Props = { email: string; onBack: () => void; onEdit: () => void };

export function ResetStep({ email, onBack, onEdit, onSend }: Props & { onSend: () => void }) {
  return (
    <div className="p-6 sm:p-12">
      <BackButton onClick={onBack} />
      <EmailChip email={email} onEdit={onEdit} />
      <StepHeading title="Reset your password" description="We'll send a reset link to the email above." />
      <Button className="mt-6" onClick={onSend}>
        Send Reset Link
      </Button>
    </div>
  );
}

export function InboxStep({ email, onBack, onEdit, onResend }: Props & { onResend: () => void }) {
  return (
    <div className="p-6 sm:p-12">
      <BackButton onClick={onBack} />
      <EmailChip email={email} onEdit={onEdit} />
      <StepHeading title="Check your inbox" description={`We've sent a password reset link to ${email}.`} />
      <Button className="mt-6" onClick={onBack}>
        Back to Log In
      </Button>
      <p className="mt-6 text-[13px] leading-4 text-muted-ink">
        Didn&apos;t get it?{" "}
        <button type="button" onClick={onResend}>
          Resend link
        </button>
      </p>
    </div>
  );
}
