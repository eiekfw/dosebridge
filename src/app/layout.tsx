import type { Metadata } from "next";
import { Figtree, Noto_Sans, Noto_Sans_TC } from "next/font/google";
import "./globals.css";

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-figtree",
  display: "swap",
});

const notoSans = Noto_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-sans",
  display: "swap",
});

const notoSansTC = Noto_Sans_TC({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-noto-tc",
  display: "swap",
});

export const metadata: Metadata = {
  title: "DoseBridge — Neuro-Symbolic Medication Safety & 24h Schedule Copilot",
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
      className={`${figtree.variable} ${notoSans.variable} ${notoSansTC.variable}`}
    >
      <body className="min-h-screen antialiased bg-[var(--surface-paper)] text-[var(--ink-primary)] selection:bg-[#0B6E75]/15 selection:text-[#0F1D2B]">
        {children}
      </body>
    </html>
  );
}
