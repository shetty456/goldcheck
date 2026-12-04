import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GoldCheck — a clearer gold loan",
  description: "Understand your gold loan range before your visit.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
