import type { Metadata } from "next";
import { Fraunces, Manrope } from "next/font/google";
import "./globals.css";
import { ChromeSite } from "@/components/chrome-site";
import { LangueProvider } from "@/lib/i18n";
import { TraducteurAuto } from "@/components/traducteur-auto";
import { ScrollReveal } from "@/components/scroll-reveal";
import { ThemeProvider } from "@/components/theme-provider";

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
    <html lang="fr" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var t=localStorage.getItem('casatour-theme');if(!t){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}if(t==='dark'){document.documentElement.classList.add('dark');}}catch(e){}})();",
          }}
        />
      </head>
      <body
        className={`${manrope.variable} ${fraunces.variable} font-sans min-h-screen flex flex-col`}
      >
        <ThemeProvider>
          <LangueProvider>
            <ChromeSite>{children}</ChromeSite>
            <ScrollReveal />
            <TraducteurAuto />
          </LangueProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
