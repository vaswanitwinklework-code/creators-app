import type { Metadata } from "next";
import { BookingsPage } from "@/components/booking/bookings-page";

export const metadata: Metadata = { title: "Bookings · Creators.app" };

export default function Page() {
  return <BookingsPage />;
}
