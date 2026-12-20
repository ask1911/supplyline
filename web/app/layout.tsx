import type { Metadata } from "next";
import { Inter, Instrument_Serif, Quicksand } from "next/font/google";
import "./globals.css";
import { getLang } from "@/lib/lang";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const serif = Instrument_Serif({ variable: "--font-serif", subsets: ["latin"], weight: "400", style: ["normal", "italic"] });
const quicksand = Quicksand({ variable: "--font-quicksand", subsets: ["latin"], weight: "700" });

export const metadata: Metadata = {
  title: "Supplyline",
  description: "See drug shortages coming before the shelf is empty.",
  appleWebApp: { capable: true, title: "Supplyline", statusBarStyle: "default" },
  icons: { icon: "/icon-192.png", apple: "/apple-touch-icon.png" },
};

export const viewport = { themeColor: "#f5f3ee" };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const lang = await getLang();
  return (
    <html lang={lang} className={`${inter.variable} ${serif.variable} ${quicksand.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
