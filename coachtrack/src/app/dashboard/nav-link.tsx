"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "@/components/ui";

export function NavLink({ href, label }: { href: string; label: string }) {
  const pathname = usePathname();
  const active = href === "/dashboard" ? pathname === href : pathname.startsWith(href);

  return (
    <Link
      href={href}
      className={cx(
        "rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors",
        active ? "bg-primary-soft text-[var(--color-primary-soft-text)]" : "text-ink-soft hover:bg-[var(--color-border-soft)]"
      )}
    >
      {label}
    </Link>
  );
}
