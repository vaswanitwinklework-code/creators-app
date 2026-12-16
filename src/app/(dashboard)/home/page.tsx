import type { Metadata } from "next";

export const metadata: Metadata = { title: "Home · Creators.app" };

const bar = "block h-2.5 rounded-full";

export default function HomePage() {
  return (
    <div className="px-4 pt-8 pb-8 lg:pr-10 lg:pl-[34px]">
      <h1 className="text-2xl leading-8 font-semibold">Good afternoon, Aanya</h1>
      <p className="mt-4 text-sm text-muted-ink">Here’s what’s happening with your page today.</p>
      <div aria-hidden className="mt-[23px] grid grid-cols-2 gap-[17px] xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-[110px] rounded-2xl border border-line p-5">
            <span className={`${bar} w-[90px] bg-[#d9d6d2]`} />
            <span className="mt-2.5 block h-[22px] w-[60px] rounded-md bg-[#e2e1e8]" />
          </div>
        ))}
      </div>
      <div aria-hidden className="mt-6 grid grid-cols-1 gap-4 xl:grid-cols-2">
        {[0, 1].map((i) => (
          <div key={i} className="h-[380px] space-y-3 rounded-2xl border border-line p-5">
            <span className={`${bar} w-[320px] max-w-full bg-[#d9d6d2]`} />
            {[220, 320, 220, 320, 220].map((w, j) => (
              <span key={j} className={`${bar} max-w-full bg-[#e2e1e8]`} style={{ width: w }} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
