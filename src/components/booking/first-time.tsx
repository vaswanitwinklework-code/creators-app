import { ArrowUpRight, CalendarDays, Handshake } from "lucide-react";
import Link from "next/link";

export function FirstTime() {
  return (
    <div className="px-4 pt-[43px] pb-10 lg:pr-10 lg:pl-10">
      <h1 className="text-[28px] leading-8 font-semibold">Bookings</h1>
      <p className="mt-1.5 text-sm text-muted-ink">Get booked for 1:1 calls by fans and brands.</p>

      <section className="relative mt-[19px] min-h-[403px] overflow-hidden rounded-3xl bg-[#18171d] p-8 text-white sm:px-14 sm:pt-[54px]">
        <p className="text-xs font-semibold tracking-[0.1em] text-[#aaa8b4]">BOOKINGS · 1:1 CALLS</p>
        <h2 className="relative z-10 mt-[22px] text-[28px] leading-tight font-semibold sm:text-[38px] sm:leading-[46px]">
          Get paid for your time,
          <br className="hidden sm:block" /> and let brands come to you
        </h2>
        <p className="relative z-10 mt-[15px] max-w-[520px] text-base leading-[25px] text-white/70">
          Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours and prices
          — and approve every request.
        </p>
        <Link
          href="/bookings/availability"
          className="relative z-10 mt-[18px] flex h-12 w-fit items-center gap-3 rounded-xl bg-white px-[22px] text-[15px] font-semibold text-[#18171d]"
        >
          Set up bookings
          <ArrowUpRight className="size-4" />
        </Link>
        <p className="relative z-10 mt-[18px] text-[13px] text-white/50">
          Takes about 3 minutes. Nothing goes live until you share your link.
        </p>

        <div aria-hidden className="absolute top-[202px] right-[186px] hidden xl:block">
          {[180, 294, 414].map((size) => (
            <span
              key={size}
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10"
              style={{ width: size, height: size }}
            />
          ))}
          <div className="absolute -top-[72px] -left-[194px] w-[263px] whitespace-nowrap rotate-3 rounded-xl bg-white p-4 text-[#18171d] shadow-modal">
            <div className="flex items-center gap-2">
              <span className="grid size-6 place-items-center rounded-full bg-[#f5f6f9] text-[10px] font-semibold">
                P
              </span>
              <span className="text-[11px] leading-[15px] text-muted-ink">
                <b className="block text-[13px] text-[#18171d]">Priya Sharma</b>
                Video · 30 min · Thu 4:00 PM
              </span>
              <b className="ml-auto text-[13px]">₹1,500</b>
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-1.5 text-center text-[13px] font-semibold">
              <span className="rounded-lg border border-line py-1.5">Decline</span>
              <span className="rounded-lg bg-[#18171d] py-1.5 text-white">Accept</span>
            </div>
          </div>
          <span className="absolute top-[59px] -left-[79px] flex h-[26px] w-[161px] items-center justify-center gap-1.5 rounded-full bg-white text-[11px] font-semibold text-[#18171d]">
            <Handshake className="size-3" />
            Nike wants a collab call
          </span>
        </div>
      </section>

      <section className="mt-[21px] rounded-[20px] border border-line">
        <div className="flex min-h-[53px] flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3 sm:px-7 sm:py-0">
          <p className="text-xs font-semibold tracking-[0.1em] text-muted-ink">GET STARTED · 2 STEPS + 2 s OPTIONAL</p>
          <p className="flex items-center gap-1 text-xs text-muted-ink">
            <span className="h-1 w-7 rounded-full bg-[#e2e1e7]" />
            <span className="mr-1.5 h-1 w-7 rounded-full bg-[#e2e1e7]" />0 of 2 done
          </p>
        </div>
        <ol className="grid md:grid-cols-2">
          <li className="p-7 pt-6 md:border-r md:border-line">
            <span className="grid size-[30px] place-items-center rounded-lg bg-[#f5f6f9] text-[13px] font-semibold">
              1
            </span>
            <h3 className="mt-[11px] text-base font-semibold">Set your hours &amp; prices</h3>
            <p className="mt-2 text-[13px] leading-[21px] text-muted-ink">
              Pick when people can book you and what each call costs — all on one page.
            </p>
            <Link
              href="/bookings/availability"
              className="mt-[25px] flex h-[33px] w-fit items-center gap-2 rounded-lg bg-[#18171d] px-[15px] text-[13px] font-semibold text-white"
            >
              <CalendarDays className="size-3.5" />
              Set hours &amp; prices
            </Link>
          </li>
          <li className="p-7 pt-6">
            <span className="grid size-[30px] place-items-center rounded-lg bg-[#f5f6f9] text-[13px] font-semibold">
              2
            </span>
            <h3 className="mt-[11px] flex items-center gap-2.5 text-base font-semibold">
              Let AI take brand calls
              <span className="rounded-full bg-[#f5f6f9] px-2.5 py-0.5 text-[11px] font-medium text-muted-ink">
                Optional
              </span>
            </h3>
            <p className="mt-2 text-[13px] leading-[21px] text-muted-ink">
              Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.
            </p>
          </li>
        </ol>
      </section>
    </div>
  );
}
