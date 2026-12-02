import { Newsreader, Source_Sans_3 } from "next/font/google";

// A warm, bookish serif for headings with a quiet supporting sans. The optical
// size axis gives large headings their finer display cut.
export const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-newsreader",
  display: "swap",
});
export const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-source-sans",
  display: "swap",
});

export const fontVariables = `${newsreader.variable} ${sourceSans.variable}`;
