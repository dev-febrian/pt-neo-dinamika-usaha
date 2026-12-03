import type { Metadata } from "next";
import { Instrument_Serif, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { LocaleProvider } from "@/lib/i18n";
import { SmoothScrollProvider } from "@/components/motion/SmoothScrollProvider";
import { ScrollProgressBar } from "@/components/motion/ScrollProgressBar";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-editorial",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "PT. Neo Dinamika Usaha | Independent Marine Surveyor, Inspection & Laboratory",
    template: "%s | PT. Neo Dinamika Usaha",
  },
  description:
    "PT. Neo Dinamika Usaha is an independent surveyor company in Indonesia providing marine draft survey, bunker survey, lashing survey, steel product inspection, technical consulting, and laboratory analysis.",
  keywords: [
    "PT Neo Dinamika Usaha",
    "Independent Surveyor Indonesia",
    "Marine Draft Survey",
    "Marine Bunker Survey",
    "Lashing Surveyor",
    "Steel Product Inspection",
    "Cargo Supervision",
    "Laboratory Analysis",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-white text-[#0B1F3A] antialiased selection:bg-[#0D62B2]/15 selection:text-[#0B2C5F]">
        <LocaleProvider>
          <ScrollProgressBar />
          <SmoothScrollProvider>{children}</SmoothScrollProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
