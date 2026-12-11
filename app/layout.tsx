import type { Metadata } from "next";
import { Archivo, Covered_By_Your_Grace } from "next/font/google";
import "./globals.css";

const pencil = Covered_By_Your_Grace({ weight: "400", subsets: ["latin"], variable: "--font-pencil" });
const print = Archivo({ weight: "600", subsets: ["latin"], variable: "--font-print" });

export const metadata: Metadata = {
  title: "Hue Are You",
  description: "Pick the color you're most drawn to and the one you're least drawn to, with your friends. Get two paint-chip palettes and your group's color story.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${pencil.variable} ${print.variable}`}>
      <body>{children}</body>
    </html>
  );
}
