import { Archivo, Besley, Onest } from "next/font/google";

/** The site's one family. The width axis does the work a second face would. */
export const fontSans = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
  variable: "--font-archivo",
});

/** Only for the "read-along" look at /looks/read-along. Not preloaded. */
const besley = Besley({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-besley",
  preload: false,
});
const onest = Onest({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-onest",
  preload: false,
});
export const previewFonts = `${besley.variable} ${onest.variable}`;
