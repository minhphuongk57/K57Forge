import type { Metadata } from "next";
import Link from "next/link";
import { themeScript } from "@/lib/theme-script";
import { fontVariables } from "./fonts";
import "@/styles/site.css";

export const metadata: Metadata = { title: "Page not found · K57Forge" };

export default function NotFound() {
  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans">
        <main className="grid min-h-dvh content-center gap-6 px-6 md:px-16">
          <h1 className="display text-[clamp(3.5rem,13vw,13rem)]">This one cracked in the fire</h1>
          <p className="max-w-[44ch] text-lg">There is no page at this address. The item may have been renamed.</p>
          <p className="flex gap-6 font-semibold">
            <Link href="/library" className="bg-ink px-5 py-3 text-bg">Browse the library</Link>
            <Link href="/" className="py-3 underline underline-offset-4">Go home</Link>
          </p>
        </main>
      </body>
    </html>
  );
}
