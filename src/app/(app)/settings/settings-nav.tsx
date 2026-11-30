"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";

const links = [
  { href: "/settings", label: "Profile" },
  { href: "/settings/account", label: "Account" },
  { href: "/settings/security", label: "Where you're signed in" },
];

export function SettingsNav({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();
  const all = isAdmin ? [...links, { href: "/settings/system", label: "System" }] : links;

  return (
    <nav aria-label="Settings" className="-mx-1 flex gap-1 overflow-x-auto px-1 py-1">
      {all.map((link) => (
        <Link key={link.href} href={link.href} aria-current={pathname === link.href ? "page" : undefined} className={buttonVariants({ variant: pathname === link.href ? "secondary" : "ghost" })}>
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
