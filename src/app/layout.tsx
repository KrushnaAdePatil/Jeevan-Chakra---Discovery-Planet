import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#02060c",
};

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Jeevan Chakra — Discovery Planet",
    template: "%s · Jeevan Chakra",
  },
  description:
    "An interactive single-screen encyclopedia of life on Earth — dive through space, clouds, and soaring birds into mammals, birds, reptiles, amphibians, fishes, insects, flora, fungi, microorganisms, and extinct giants.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${inter.variable} h-full overflow-hidden`}
      suppressHydrationWarning
    >
      <body className="h-full overflow-hidden bg-[#02060c] font-body text-white antialiased touch-manipulation [-webkit-tap-highlight-color:transparent]">
        {children}
      </body>
    </html>
  );
}
