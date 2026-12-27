import Link from "next/link";
import { site } from "@/lib/site";
import { NavLink } from "./nav-link";
import { PaletteButton } from "./palette-button";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 bg-bg">
      <div className="flex h-14 items-center gap-x-3 px-4 max-[349px]:gap-x-2 sm:gap-x-4 md:gap-x-8 md:px-8">
        <Link href="/" className="display hammer text-lg sm:text-xl [--w:100%]">
          K57Forge
        </Link>
        <nav aria-label="Main" className="flex h-full items-center gap-3 text-[15px] max-[349px]:gap-2.5 max-[349px]:text-sm sm:gap-4 font-medium md:gap-6">
          <NavLink href="/library">Library</NavLink>
          <NavLink href="/studio/magnetic-button" base="/studio">
            Studio
          </NavLink>
          <NavLink href="/docs/start" base="/docs">
            Docs
          </NavLink>
        </nav>
        <div className="-mr-2 ml-auto flex items-center sm:mr-0 sm:gap-1 md:gap-2">
          <PaletteButton />
          <ThemeToggle />
          <a href={site.repository} aria-label="K57Forge on GitHub" className="hidden size-9 place-items-center hover:bg-surface sm:grid">
            <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
              <path d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38v-1.49c-2.23.48-2.7-.95-2.7-.95-.36-.92-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.8.06 1.23.83 1.23.83.72 1.22 1.87.87 2.33.66.07-.52.28-.87.5-1.07-1.77-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.01.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.28.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0 0 8 0Z" />
            </svg>
          </a>
        </div>
      </div>
      <div aria-hidden className="temper-edge h-[3px]" />
    </header>
  );
}
