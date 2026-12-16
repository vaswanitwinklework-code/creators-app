import type { Metadata } from "next";
import { WebsiteBuilder } from "@/components/website/website-builder";

export const metadata: Metadata = { title: "Your website · Creators.app" };

export default function WebsitePage() {
  return <WebsiteBuilder />;
}
