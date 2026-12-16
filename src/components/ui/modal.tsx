import { X } from "lucide-react";
import { Dialog } from "radix-ui";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Props = { open: boolean; onClose: () => void; className?: string; overlayClassName?: string; children: ReactNode };

export function Modal({ open, onClose, className, overlayClassName, children }: Props) {
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className={cn("fixed inset-0 z-40 bg-black/40", overlayClassName)} />
        <Dialog.Content
          className={cn(
            "fixed top-1/2 left-1/2 z-40 max-h-[calc(100dvh-24px)] w-[560px] max-w-[calc(100vw-24px)] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-2xl bg-white p-5 text-[#18171d] shadow-modal outline-none sm:p-7",
            className,
          )}
        >
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function CloseButton({ className }: { className?: string }) {
  return (
    <Dialog.Close
      aria-label="Close"
      className={cn("absolute top-5 right-5 sm:top-7 sm:right-7 text-muted-ink", className)}
    >
      <X className="size-[18px]" strokeWidth={1.5} />
    </Dialog.Close>
  );
}
