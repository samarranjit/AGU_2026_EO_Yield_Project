import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const body = localFont({
  src: [
    { path: "./fonts/Inter-Regular.ttf", weight: "400" },
    { path: "./fonts/Inter-Medium.ttf", weight: "500" },
    { path: "./fonts/Inter-SemiBold.ttf", weight: "600" },
    { path: "./fonts/Inter-Bold.ttf", weight: "700" },
  ],
  variable: "--font-body",
  display: "swap",
});

const display = localFont({
  src: [
    { path: "./fonts/SpaceGrotesk-Medium.ttf", weight: "500" },
    { path: "./fonts/SpaceGrotesk-SemiBold.ttf", weight: "600" },
    { path: "./fonts/SpaceGrotesk-Bold.ttf", weight: "700" },
  ],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Prithvi-EO soybean yield at 30 m · AGU 2026 · IN51C-2048",
  description:
    "Evaluating a geospatial foundation model for transferable subfield-scale crop yield prediction. An interactive version of the AGU 2026 poster.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable}`}>
      <body>{children}</body>
    </html>
  );
}
