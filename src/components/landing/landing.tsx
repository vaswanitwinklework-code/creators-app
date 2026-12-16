"use client";

import { useState } from "react";
import { AuthDialog } from "@/components/auth/auth-dialog";

export function Landing() {
  const [open, setOpen] = useState(false);
  const signIn = () => setOpen(true);

  return (
    <div className="min-h-dvh bg-[#fafafa] font-inter">
      <header className="relative flex h-[66px] items-center justify-between bg-[#f5f5f5] px-6">
        <div aria-label="Logo placeholder" className="h-6 w-20 bg-[#bfbfbf] sm:w-[110px]" />
        <nav className="absolute left-[416px] hidden gap-8 text-sm text-[#737373] lg:flex">
          {[1, 2, 3, 4].map((n) => (
            <span key={n} className="bg-white">
              Nav {n}
            </span>
          ))}
        </nav>
        <div className="flex items-center gap-4 text-sm whitespace-nowrap sm:gap-7">
          <button type="button" onClick={signIn} className="text-black">
            Sign In
          </button>
          <button type="button" onClick={signIn} className="h-[33px] w-[145px] rounded bg-[#1e1e1e] text-white">
            Join as a Creator
          </button>
        </div>
      </header>

      <main className="flex flex-col items-center px-4 pt-[97px] pb-10 text-center">
        <p className="text-xs leading-4 tracking-[0.08em] text-[#8c8c8c]">PLACEHOLDER EYEBROW TEXT</p>
        <h1 className="mt-5 max-w-[680px] text-3xl leading-tight font-bold text-[#333] sm:text-5xl sm:leading-[58px]">
          Lo-Fi Dummy Headline Goes Here
        </h1>
        <p className="mt-[21px] max-w-[560px] text-lg leading-[22px] text-[#737373]">
          Placeholder supporting copy for the dummy landing page. This text stands in for real messaging until content
          is finalized.
        </p>
        <div className="mt-[17px] flex gap-3 text-sm">
          <button type="button" onClick={signIn} className="h-[41px] w-[126px] rounded bg-[#4d4d4d] text-white">
            Get Started
          </button>
          <button type="button" className="h-[43px] w-[126px] rounded border border-[#bbb] bg-white text-[#4d4d4d]">
            Learn More
          </button>
        </div>
        <div className="mt-5 grid aspect-[1000/460] w-full max-w-[1000px] place-items-center bg-[#d9d9d9] text-sm text-[#8c8c8c]">
          IMAGE PLACEHOLDER
        </div>
      </main>

      <AuthDialog open={open} onOpenChange={setOpen} />
    </div>
  );
}
