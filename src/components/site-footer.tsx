import Link from "next/link";
import { site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-28 bg-ink text-bg">
      <div aria-hidden className="temper-edge h-[3px]" />
      <div className="grid gap-10 px-4 py-14 md:px-8 lg:grid-cols-[1.6fr_1fr]">
        <p className="display text-[clamp(2.4rem,6vw,6.5rem)] [--w:75%]">
          {site.tagline.split(" ").map((word) => (
            <span key={word} className="hammer block w-fit">{word}</span>
          ))}
        </p>
        <div className="flex flex-col justify-between gap-8 text-lg">
          <p className="max-w-[40ch] leading-relaxed">Everything here is MIT licensed. Use it at work, change it, sell what you make with it. If you build a part worth sharing, send it in.</p>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 font-medium">
            <Link href="/library" className="underline-offset-4 hover:underline">Library</Link>
            <Link href="/docs/start" className="underline-offset-4 hover:underline">Docs</Link>
            <Link href="/docs/contributing" className="underline-offset-4 hover:underline">Contribute</Link>
            <Link href="/docs/licences" className="underline-offset-4 hover:underline">Licences</Link>
            <a href={site.repository} className="underline-offset-4 hover:underline">GitHub</a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
