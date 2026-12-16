"use client";

import { BadgeCheck, ChevronDown, CreditCard, Image as ImageIcon, Link2, Pin, Send } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useState, useSyncExternalStore, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

const COLORS = [
  { name: "Purple", value: "#5a2efe" },
  { name: "Charcoal", value: "#000000" },
  { name: "Orange", value: "#ff4d00" },
  { name: "Red", value: "#e8281e" },
];
const FONTS = [
  { name: "Geist", family: "var(--font-geist)" },
  { name: "Figtree", family: "var(--font-figtree)" },
  { name: "DM Sans", family: "var(--font-dm-sans)" },
  { name: "Urbanist", family: "var(--font-urbanist)" },
];

const noSubscribe = () => () => {};

export function WebsiteBuilder() {
  const [color, setColor] = useState(COLORS[0]);
  const [font, setFont] = useState(FONTS[0]);
  const username = useSyncExternalStore(
    noSubscribe,
    () => sessionStorage.getItem("username") || "aanya",
    () => "aanya",
  );

  return (
    <main className="mx-auto max-w-[1440px] px-4 pt-[37px] pb-6 font-inter lg:pr-[58px] lg:pl-[47px]">
      <h1 className="pt-[3px] pl-[9px] text-center text-3xl leading-9 font-bold">Here&apos;s your website</h1>
      <p className="mt-px pl-[9px] text-center text-[15px] leading-6 text-muted-ink">
        Preview and customize the look — you can always change this later.
      </p>

      <div className="mt-[39px] flex flex-col gap-6 lg:flex-row">
        <Preview username={username} color={color.value} font={font.family} />

        <aside className="flex w-full flex-col gap-3.5 lg:mt-1 lg:w-[511px] lg:shrink-0">
          <section className="rounded-2xl border border-line p-7 pb-[69px] shadow-card">
            <h2 className="text-xl leading-7 font-bold">Make it yours</h2>
            <p className="mt-[22px] text-[13px] leading-5 text-muted-ink">
              Pick a look for your site. You can change this anytime.
            </p>
            <h3 className="mt-[18px] text-[13px] leading-5 font-medium text-muted-ink">Color</h3>
            <div role="radiogroup" aria-label="Color" className="mt-5 flex gap-4">
              {COLORS.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  role="radio"
                  aria-checked={c === color}
                  onClick={() => setColor(c)}
                  className="flex w-12 flex-col items-center gap-1 text-[11px] text-[#6c6c77]"
                >
                  <span
                    className={cn(
                      "grid size-12 place-items-center rounded-full border-2 border-transparent",
                      c === color && "border-primary",
                    )}
                  >
                    <span className="size-9 rounded-full" style={{ background: c.value }} />
                  </span>
                  {c.name}
                </button>
              ))}
            </div>
            <h3 className="mt-[19px] text-[13px] leading-5 font-medium text-muted-ink">Font</h3>
            <div role="radiogroup" aria-label="Font" className="mt-[23px] space-y-2.5">
              {FONTS.map((f) => (
                <button
                  key={f.name}
                  type="button"
                  role="radio"
                  aria-checked={f === font}
                  onClick={() => setFont(f)}
                  className={cn(
                    "flex h-[45px] w-full items-center gap-3 rounded-lg border border-line bg-chip px-4 text-[13px]",
                    f === font && "border-2 border-primary",
                  )}
                  style={{ fontFamily: f.family }}
                >
                  <span className="text-lg">Aa</span>
                  {f.name}
                </button>
              ))}
            </div>
          </section>
          <ul className="space-y-[19px] rounded-2xl border border-line px-7 pt-[25px] pb-[34px] text-base leading-6 text-muted-ink shadow-card">
            {[
              [ImageIcon, "Post exclusive content for your subscribers"] as const,
              [CreditCard, "Sell memberships & one-off unlocks"] as const,
              [Link2, "Replace every other bio link with this one"] as const,
            ].map(([Icon, text]) => (
              <li key={text} className="flex items-center gap-3">
                <Icon className="size-[18px] shrink-0 text-ink" strokeWidth={1.5} />
                {text}
              </li>
            ))}
          </ul>
        </aside>
      </div>

      <div className="mt-[39px] flex flex-wrap gap-[17px]">
        <Link
          href="/bookings"
          className="grid h-16 w-full sm:w-[278px] place-items-center rounded-lg bg-brand text-base font-medium text-white"
        >
          Complete Building the Website
        </Link>
        <Link
          href="/bookings"
          className="grid h-16 w-full sm:w-[217px] place-items-center rounded-lg border border-line bg-social text-base"
        >
          Skip to Dashboard
        </Link>
      </div>
    </main>
  );
}

function Tile({ className }: { className?: string }) {
  return (
    <div className={cn("grid place-items-center bg-[#cfceca]", className)}>
      <ImageIcon className="size-3" />
    </div>
  );
}

// Static sample of the creator's public page, drawn at the design's 799 × 762 size.
function Preview({ username, color, font }: { username: string; color: string; font: string }) {
  const accent = "bg-(--accent) text-white rounded-md grid place-items-center font-semibold";
  const [scale, setScale] = useState(1);
  const measure = useCallback((el: HTMLDivElement | null) => {
    if (!el) return;
    const observer = new ResizeObserver(() => setScale(Math.min(1, el.clientWidth / 799)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={measure} className="min-w-0 flex-1 overflow-hidden">
      <div
        aria-label="Website preview"
        className="h-[762px] w-[799px] overflow-hidden rounded-2xl border border-line bg-white shadow-card"
        style={{ "--accent": color, zoom: scale } as CSSProperties}
      >
        <div className="flex h-[43px] items-center gap-2 bg-chip px-4">
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-2 rounded-full bg-[#c9c8c4]" />
          ))}
          <span className="ml-1 max-w-[500px] truncate rounded-full bg-white px-3 py-1 text-xs text-[#6c6c77]">
            creators.app/{username}
          </span>
        </div>

        <div className="relative h-[717px] text-[9px] leading-[13px] text-[#353241]" style={{ fontFamily: font }}>
          <div className="flex h-10 items-center border-b border-line px-[21px]">
            <span className="border-b border-ink font-semibold">Home</span>
            <span className="ml-[18px] font-semibold text-muted-ink">Exclusive</span>
            <span className="relative top-[3px] ml-auto font-semibold">Log In</span>
            <span className={cn(accent, "ml-3 h-7 w-[46px]")}>Join</span>
            <Send className="mx-4 size-2.5" />
          </div>

          <div className="absolute top-[67px] left-[43px] w-[211px]">
            <div className="h-[341px] overflow-hidden rounded-xl bg-chip text-center">
              <Image
                src="/preview/cover.jpg"
                loading="eager"
                alt=""
                width={211}
                height={219}
                className="h-[219px] w-full rounded-b-xl object-cover"
              />
              <Image
                src="/preview/avatar.jpg"
                alt=""
                width={59}
                height={59}
                className="relative mx-auto -mt-[29px] rounded-full border-2 border-(--accent)"
              />
              <p className="mt-1.5 flex items-center justify-center gap-1 text-xs font-semibold">
                Maya Chen <BadgeCheck className="size-2.5" />
              </p>
              <p className="mt-[5px] px-3 text-[7.5px] leading-[10px] text-muted-ink">
                Yoga teacher &amp; wellness coach · slow living advocate. Sharing what&apos;s helping me build a life
                that feels good, one mindful step at a time <b className="text-(--accent)">see more</b>
              </p>
              <div className="mt-2 flex justify-center gap-1.5">
                <span className={cn(accent, "h-[26px] w-[91px]")}>Send Enquiry</span>
                <span className="flex h-[26px] w-[91px] items-center justify-center gap-1 rounded-md border border-line bg-white font-semibold">
                  Connect <ChevronDown className="size-2.5" />
                </span>
              </div>
            </div>
            <div className="mt-3.5 h-[79px] overflow-hidden rounded-xl bg-chip p-1.5">
              <p className="text-[9.9px] font-semibold">Highlights</p>
              <div className="mt-1.5 flex gap-1 text-center text-[5.5px] font-medium text-[#5f5f69]">
                {["Yoga", "Recipes", "Studio", "Q&A", "Travel", "Tips"].map((label) => (
                  <span key={label} className="w-[33px] shrink-0">
                    <span className="mb-1 block size-[33px] rounded-full bg-white/70" />
                    {label}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="absolute top-[67px] left-[267px] w-[302px]">
            <div className="flex gap-1.5 text-[7.5px] font-semibold">
              <span className="rounded-full bg-ink px-2.5 py-1 text-white">All</span>
              <span className="rounded-full border border-line px-2.5 py-1 text-[#5f5f69]">Members Only</span>
              <span className="rounded-full border border-line px-2.5 py-1 text-[#5f5f69]">Public</span>
            </div>
            <p className="mt-1 text-[8.25px] font-semibold">Recent</p>
            <p className="mt-2 flex items-center gap-1 text-[7px] text-muted-ink">
              <Pin className="size-2" /> Pinned · 1h ago
            </p>
            <div className="mt-1.5 grid h-[187px] grid-cols-[175px_1fr_1fr] grid-rows-2 gap-px overflow-hidden rounded-md">
              <Tile className="row-span-2" />
              <Tile />
              <Tile />
              <Tile />
              <div className="grid place-items-center bg-[#555452] text-sm font-semibold text-white">+3</div>
            </div>
            <p className="font-medium mt-1.5 border-b border-line pb-3">
              Sunday market haul + what&apos;s in my studio bag this week
            </p>
            <p className="mt-[5px] text-[7px] text-muted-ink">2h ago</p>
            <p className="mt-1 leading-[11px] font-medium">
              Three things I wish someone told me before my first year of teaching yoga: your body will not look like
              your students&apos; bodies, rest is a practice not a reward, and the...
            </p>
            <p className="mt-0.5 border-b border-line pb-[9px] font-semibold">see more</p>
            <p className="mt-1 text-[7px] text-muted-ink">5h ago</p>
            <div className="mt-1 grid h-[186px] grid-cols-[175px_1fr] grid-rows-2 gap-0.5 overflow-hidden rounded-md">
              <Tile className="row-span-2" />
              <Tile />
              <Tile />
            </div>
            <p className="font-medium mt-2">Studio shoot</p>
          </div>

          <div className="absolute top-[67px] left-[582px] w-[164px]">
            <div className="relative h-[154px] overflow-hidden rounded-xl bg-linear-to-br from-(--accent) to-[#1d1933] p-2.5 text-white">
              <span className="rounded bg-white/20 px-1.5 py-0.5 text-[6px] font-semibold">● UPCOMING EVENT</span>
              <p className="absolute bottom-11 left-2.5 text-[11px] leading-[14px] font-semibold">
                Live Q&amp;A: Building a
                <br />
                Slow Morning Routine
              </p>
              <span className="absolute bottom-7 left-2.5 text-[7px] text-white/60">Sun, Aug 24 · 7:00 PM</span>
              <span className="absolute bottom-3 left-2.5 rounded bg-white px-2.5 py-0.5 text-[7px] font-semibold text-ink">
                Set Reminder
              </span>
            </div>
            <div aria-hidden className="mt-1.5 flex justify-center gap-1">
              <span className="h-[3px] w-2 rounded-full bg-ink" />
              <span className="size-[3px] rounded-full bg-line" />
              <span className="size-[3px] rounded-full bg-line" />
            </div>
            <p className="mt-3 flex justify-between text-[9.9px] font-semibold">
              Subscriptions <span className="text-[7px] text-[#18171d]">View all ›</span>
            </p>
            {[
              ["Community", "₹199", "Community posts & Lives"],
              ["Inner Circle", "₹599", "Everything + 1:1 access"],
            ].map(([plan, price, perk]) => (
              <div key={plan} className="mt-2 rounded-lg border border-line bg-chip p-2.5 pb-[9px]">
                <p className="font-semibold">{plan}</p>
                <p className="mt-0.5 text-xs font-semibold">
                  {price} <span className="text-[7px] font-normal text-muted-ink">/mo</span>
                </p>
                <p className="mt-0.5 text-[7px] text-muted-ink">{perk}</p>
                <span className={cn(accent, "mt-1 h-[27px]")}>Subscribe</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
