import type { Metadata } from "next";
import { Fraunces, Manrope } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AssistantWidget } from "@/components/assistant-widget";
import { LangueProvider } from "@/lib/i18n";
import { TraducteurAuto } from "@/components/traducteur-auto";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "CasaTour — Découvrir, partager et valoriser la Casamance",
    template: "%s · CasaTour",
  },
  description:
    "CasaTour réunit les destinations, les guides, les hébergements et les artisans de Casamance. Découvrez, réservez et partagez vos expériences.",
  keywords: [
    "Casamance",
    "Sénégal",
    "tourisme",
    "guides",
    "hébergements",
    "artisanat",
    "réservation",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body
        className={`${manrope.variable} ${fraunces.variable} font-sans min-h-screen flex flex-col`}
      >
        <LangueProvider>
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
          <AssistantWidget />
          <TraducteurAuto />
        </LangueProvider>
      </body>
    </html>
  );
}
