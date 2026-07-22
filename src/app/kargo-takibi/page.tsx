import type { Metadata } from "next";
import TrackingClient from "@/components/forms/TrackingClient";

export const metadata: Metadata = { title: "Kargo Takibi" };

export default function TrackingPage() {
  return <TrackingClient />;
}
