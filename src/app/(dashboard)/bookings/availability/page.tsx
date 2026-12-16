import type { Metadata } from "next";
import { AvailabilityView } from "@/components/availability/availability-view";

export const metadata: Metadata = { title: "Availability · Creators.app" };

export default function AvailabilityPage() {
  return <AvailabilityView />;
}
