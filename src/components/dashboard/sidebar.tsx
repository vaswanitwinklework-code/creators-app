"use client";

import {
  BookOpen,
  CalendarDays,
  ChartNoAxesColumn,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Handshake,
  House,
  Images,
  MessageCircleMore,
  Wallet,
  Zap,
  Menu,
  X,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { Dialog } from "radix-ui";
import { useState, useSyncExternalStore } from "react";
import { USER } from "@/lib/booking-data";
import { cn } from "@/lib/utils";
import { GuardedLink } from "./guard";

const GROUPS = [
  {
    title: "OVERVIEW",
    items: [
      { label: "Home", icon: House, href: "/home" },
      { label: "Bookings", icon: CalendarDays, href: "/bookings" },
      { label: "Messages", icon: MessageCircleMore },
      { label: "Analytics", icon: ChartNoAxesColumn },
    ],
  },
  {
    title: "MAIN",
    items: [
      { label: "Brands & Work", icon: Handshake, badge: 3 },
      { label: "DM Automation", icon: Zap },
      { label: "Scheduling Posts", icon: Images },
    ],
  },
  {
    title: "MORE",
    items: [
      { label: "Wallet & Earnings", icon: Wallet },
      { label: "Learn & Earn", icon: BookOpen },
    ],
  },
];

const noSubscribe = () => () => {};

function Nav() {
  const pathname = usePathname();
  return (
    <nav className="mt-6 space-y-[23px]">
      {GROUPS.map((group) => (
        <div key={group.title}>
          <p className="px-2.5 text-xs leading-4 text-[#6f6d77]">{group.title}</p>
          <ul className="mt-[9px]">
            {group.items.map(({ label, icon: Icon, ...item }) => {
              const href = "href" in item ? item.href : undefined;
              const active = href && pathname.startsWith(href);
              const classes = cn(
                "flex h-11 items-center gap-2.5 rounded-lg border border-transparent px-2.5 text-base",
                active && "border-line bg-white",
              );
              const content = (
                <>
                  <Icon className="size-[15px]" strokeWidth={1.5} />
                  {label}
                  {"badge" in item && (
                    <span className="mr-2.5 ml-auto grid size-[18px] place-items-center rounded-full bg-[#e5484d] text-[11px] text-white">
                      {item.badge}
                    </span>
                  )}
                </>
              );
              return (
                <li key={label}>
                  {href ? (
                    <GuardedLink href={href} aria-current={active ? "page" : undefined} className={classes}>
                      {content}
                    </GuardedLink>
                  ) : (
                    <span className={classes} title="Not part of this design">
                      {content}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function SidebarContent() {
  const username = useSyncExternalStore(
    noSubscribe,
    () => sessionStorage.getItem("username") || "aanya",
    () => "aanya",
  );
  return (
    <>
      <div className="flex items-center gap-2 text-base font-semibold text-primary">
        <span className="size-6 rounded-md bg-[#18171d]" />
        Creators.app
      </div>
      <p className="mt-6 text-xs leading-4">YOUR WEBSITE</p>
      <div className="mt-3.5 flex h-14 shrink-0 items-center gap-2.5 rounded-xl border border-line bg-white px-[11px]">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#2b2b2b] text-xs text-white">AK</span>
        <span className="truncate text-[13px] font-medium">creators.app/{username}</span>
        <ChevronRight className="ml-auto size-4 shrink-0" strokeWidth={1.5} />
      </div>
      <Nav />
      <div className="mt-auto flex h-[62px] shrink-0 items-center gap-3 rounded-xl border border-line bg-white px-2.5">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#2b2b2b] text-xs text-white">
          {USER.initials}
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-semibold">{USER.name}</span>
          <span className="block overflow-hidden text-xs whitespace-nowrap text-[#6f6d77]">{USER.email}</span>
        </span>
        <span className="ml-auto">
          <ChevronUp className="size-4" strokeWidth={1.5} />
          <ChevronDown className="size-4" strokeWidth={1.5} />
        </span>
      </div>
    </>
  );
}

const panel = "flex-col overflow-y-auto border-r border-line bg-[#f6f6fa] px-[21px] pt-[27px] pb-[23px] text-[#353241]";

export function Sidebar() {
  return (
    <aside className={cn("sticky top-0 hidden h-dvh w-[266px] shrink-0 lg:flex", panel)}>
      <SidebarContent />
    </aside>
  );
}

export function MobileNav() {
  const pathname = usePathname();
  // Remembering where the drawer was opened closes it as soon as navigation happens.
  const [openedAt, setOpenedAt] = useState<string | null>(null);
  return (
    <Dialog.Root open={openedAt === pathname} onOpenChange={(open) => setOpenedAt(open ? pathname : null)}>
      <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-line bg-white px-4 lg:hidden">
        <Dialog.Trigger aria-label="Open menu" className="-ml-2 grid size-10 place-items-center">
          <Menu className="size-5" strokeWidth={1.5} />
        </Dialog.Trigger>
        <span className="size-6 rounded-md bg-[#18171d]" />
        <span className="font-semibold">Creators.app</span>
      </header>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/40" />
        <Dialog.Content
          aria-describedby={undefined}
          className={cn("fixed inset-y-0 left-0 z-40 flex w-[266px] max-w-[85vw] outline-none", panel)}
        >
          <Dialog.Title className="sr-only">Menu</Dialog.Title>
          <Dialog.Close aria-label="Close menu" className="absolute top-6 right-4">
            <X className="size-5" strokeWidth={1.5} />
          </Dialog.Close>
          <SidebarContent />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
