import { Cormorant_Garamond, Playfair_Display, Inter, Space_Grotesk } from "next/font/google";

export const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-heading",
  display: "swap"
});

export const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-accent",
  display: "swap"
});

export const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-body",
  display: "swap"
});

export const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-num",
  display: "swap"
});

export const fontVariables = `${cormorantGaramond.variable} ${playfairDisplay.variable} ${inter.variable} ${spaceGrotesk.variable}`;
