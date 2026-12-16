import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "h-14 w-full rounded-lg border border-line bg-white px-4 text-base text-ink outline-none placeholder:text-[#6f6d77] focus:border-primary aria-invalid:border-danger",
        className,
      )}
      {...props}
    />
  );
}
