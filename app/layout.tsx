import type { Metadata } from "next";
import localFont from "next/font/local";
import { Archivo } from "next/font/google";
import { SketchDefs } from "@/components/Doodles";
import PencilCursor from "@/components/PencilCursor";
import "./globals.css";

/* Headings, labels and body text: ZT Bros Oskon 90s. */
const display = localFont({
  src: [
    { path: "./fonts/ZTBrosOskon90s-ExtraLight.otf", weight: "200", style: "normal" },
    { path: "./fonts/ZTBrosOskon90s-Light.otf", weight: "300", style: "normal" },
    { path: "./fonts/ZTBrosOskon90s-Regular.otf", weight: "400", style: "normal" },
    { path: "./fonts/ZTBrosOskon90s-Italic.otf", weight: "400", style: "italic" },
  ],
  variable: "--font-display",
});

/* Everything people write themselves (color names, whys, their names): Nillie's Love Letters. */
const hand = localFont({ src: "./fonts/NilliesLoveLetters.ttf", weight: "400", variable: "--font-hand" });

/* The tiny printed code on each chip. */
const print = Archivo({ weight: "600", subsets: ["latin"], variable: "--font-print" });

export const metadata: Metadata = {
  title: "hue are you",
  description: "Pick the color you're most drawn to and the one you're least drawn to, with your friends. Get two paint-chip palettes and your group's color story.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${hand.variable} ${print.variable}`}>
      <body><SketchDefs /><PencilCursor />{children}</body>
    </html>
  );
}
