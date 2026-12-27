"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLink({ href, base = href, children }: { href: string; base?: string; children: React.ReactNode }) {
  const active = usePathname().startsWith(base);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className="relative flex h-full items-center text-muted hover:text-ink aria-[current]:text-ink aria-[current]:after:absolute aria-[current]:after:inset-x-0 aria-[current]:after:bottom-0 aria-[current]:after:h-[3px] aria-[current]:after:bg-ink"
    >
      {children}
    </Link>
  );
}
