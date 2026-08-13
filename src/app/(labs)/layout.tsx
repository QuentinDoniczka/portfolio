import type { Metadata } from "next";
import "./labs.css";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function LabsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
