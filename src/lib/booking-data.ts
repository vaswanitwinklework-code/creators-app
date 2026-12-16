import type { Day, Range } from "./schedule";

// Sample data copied from the design.
export const BOOKING_LINK = "creator.link/aisha";
export const USER = { name: "Karina Dang", email: "karinadang.design@gmai", initials: "KD" };

export type Booking = {
  id: string;
  name: string;
  handle: string;
  history: string;
  type: "Video" | "Voice";
  minutes: number;
  price: string;
  date: string; // "Thu, Oct 8"
  time: string;
  status: "request" | "upcoming" | "declined" | "cancelled";
  respondIn?: string;
  message?: string;
  clash?: boolean;
  day?: { label: string; number: string };
  photo?: string;
  /** Used in refund copy; "their" unless the design says otherwise. */
  possessive?: string;
};

export const BOOKINGS: Booking[] = [
  {
    id: "priya",
    photo: "/avatars/priya.jpg",
    possessive: "her",
    name: "Priya Sharma",
    handle: "@priya.wellness",
    history: "First-time booking",
    type: "Video",
    minutes: 30,
    price: "₹1,500",
    date: "Thu, Oct 8",
    time: "4:00 – 4:30 PM",
    status: "request",
    respondIn: "22h",
    message: "Excited to chat about my wellness routine — first time booking!",
    clash: true,
    day: { label: "THU", number: "8" },
  },
  {
    id: "rohan",
    photo: "/avatars/rohan.jpg",
    name: "Rohan Mehta",
    handle: "@rohan.lifts",
    history: "Booked 2 calls before",
    type: "Voice",
    minutes: 15,
    price: "₹800",
    date: "Fri, Oct 9",
    time: "11:00 – 11:15 AM",
    status: "request",
    respondIn: "40h",
    message: "Quick fitness Q&A, following up on your last reel.",
    day: { label: "FRI", number: "9" },
  },
  {
    id: "kabir",
    photo: "/avatars/kabir.jpg",
    name: "Kabir Singh",
    handle: "@kabir",
    history: "",
    type: "Video",
    minutes: 30,
    price: "₹1,500",
    date: "Today",
    time: "4:00 – 4:30 PM",
    status: "upcoming",
    day: { label: "TODAY", number: "5" },
  },
  {
    id: "ananya",
    photo: "/avatars/ananya.jpg",
    name: "Ananya Rao",
    handle: "@ananya",
    history: "",
    type: "Voice",
    minutes: 15,
    price: "₹800",
    date: "Wed, Oct 7",
    time: "6:00 – 6:15 PM",
    status: "upcoming",
    day: { label: "WED", number: "7" },
  },
  {
    id: "meera",
    name: "Meera Iyer",
    photo: "/avatars/meera.jpg",
    handle: "@meera",
    history: "",
    type: "Video",
    minutes: 30,
    price: "₹1,500",
    date: "Sat, Oct 10",
    time: "12:00 – 12:30 PM",
    status: "upcoming",
    day: { label: "SAT", number: "10" },
  },
];

export type TimeOff = { id: string; from: string; to: string; note: string };
export type Rules = { breakTime: string; notice: string; window: string };
export type Availability = { week: Day[]; timeOff: TimeOff[]; rules: Rules };

const h = (from: number, to: number): Range => [from * 60, to * 60];

export const RECOMMENDED_RULES: Rules = { breakTime: "15 min", notice: "24 hours", window: "30 days ahead" };

export const AVAILABILITY: Availability = {
  week: [
    { enabled: true, ranges: [h(10, 13), h(15, 18)] },
    { enabled: true, ranges: [h(10, 13), h(14, 18)] },
    { enabled: true, ranges: [h(10, 18)] },
    { enabled: true, ranges: [h(11, 13), h(14, 18)] },
    { enabled: true, ranges: [h(10, 16)] },
    { enabled: true, ranges: [h(11, 14)] },
    { enabled: false, ranges: [] },
  ],
  timeOff: [{ id: "travel", from: "2026-10-15", to: "2026-10-18", note: "Travelling" }],
  rules: RECOMMENDED_RULES,
};

export const CALLS_BY_DATE = [
  { date: "2026-10-21", name: "Ananya Rao", when: "Wed, Oct 21 · 6:00 PM · Voice" },
  { date: "2026-10-22", name: "Mamaearth", when: "Thu, Oct 22 · 2:00 PM · Video" },
];
