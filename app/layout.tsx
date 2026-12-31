import type { Metadata } from "next";
import { Instrument_Serif, Inter } from "next/font/google";
import { connection } from "next/server";
import "./globals.css";

/**
 * Fonts. next/font downloads them at build time and serves them from our own
 * domain, so the browser never contacts Google. Each one is exposed as a CSS
 * variable, which globals.css uses in --font-sans and --font-serif.
 */

/** Main font. latin-ext is included because it contains the rupee sign. */
const inter = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-inter" });

/** Used for the gradient headline (italic) and the timeline times (normal). */
const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
});

/** Default tab title and description. A page can override them with its own metadata. */
export const metadata: Metadata = {
  title: "PayTrace",
  description: "Find out why a paid order is stuck.",
};

/**
 * The HTML shell around every page. It loads the global CSS and puts both font
 * variables on <html> so all components can use them.
 *
 * Every page is built when it is requested and not ahead of time, because the
 * Content-Security-Policy in proxy.ts needs a new nonce in each page.
 *
 * @param children The page being shown.
 */
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  await connection();
  return (
    // The data attribute tells Next.js to jump, not glide, when moving to another page.
    <html lang="en" data-scroll-behavior="smooth" className={`${inter.variable} ${instrumentSerif.variable}`}>
      {/* Browser extensions such as ColorZilla add attributes to <body> before React loads.
          This hides that warning for <body> itself. Everything inside it is still checked. */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
