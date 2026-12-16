import { ArrowLeft, TriangleAlert } from "lucide-react";
import { Dialog } from "radix-ui";
import { cn } from "@/lib/utils";

export function FieldError({ id, message, className }: { id?: string; message?: string; className?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className={cn("flex items-center gap-1.5 text-xs leading-4 text-danger", className)}>
      <TriangleAlert className="size-3.5 shrink-0" aria-hidden />
      {message}
    </p>
  );
}

export function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label="Back" className="block size-4 text-muted-ink">
      <ArrowLeft className="size-4" strokeWidth={1.5} />
    </button>
  );
}

export function EmailChip({ email, onEdit }: { email: string; onEdit: () => void }) {
  return (
    <div className="mt-6 flex h-14 items-center justify-between gap-3 rounded-lg bg-chip px-4">
      <span className="truncate text-base">{email}</span>
      <button type="button" onClick={onEdit} className="text-base font-semibold text-primary">
        Edit
      </button>
    </div>
  );
}

export function StepHeading({ title, description }: { title: string; description: string }) {
  return (
    <div className="mt-6">
      <Dialog.Title className="text-lg leading-7 font-medium">{title}</Dialog.Title>
      <Dialog.Description className="mt-1 text-base leading-6 text-muted-ink">{description}</Dialog.Description>
    </div>
  );
}
