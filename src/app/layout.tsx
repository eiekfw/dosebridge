import type { Metadata } from "next";
import { Newsreader, Plus_Jakarta_Sans, Noto_Sans_TC } from "next/font/google";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const notoSansTC = Noto_Sans_TC({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-tc",
  display: "swap",
});

export const metadata: Metadata = {
  title: "DoseBridge — Swiss Apothecary Medication Safety & 24h Dossier",
  description:
    "Verify medication lists and pill-bottle photos against live NIH RxNorm & OpenFDA drug labels, detect hidden active-ingredient overlaps, and solve a conflict-free 24-hour daily schedule.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${plusJakarta.variable} ${notoSansTC.variable}`}
    >
      <body className="min-h-screen antialiased bg-[var(--paper-ground)] text-[var(--ink-obsidian)] selection:bg-[#C86D1F]/20 selection:text-[#101E20]">
        {children}
      </body>
    </html>
  );
}
