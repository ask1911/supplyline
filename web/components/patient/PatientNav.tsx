"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, LifeBuoy, Pill, Search } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { P } from "@/lib/patient";

export default function PatientNav({ lang }: { lang: Lang }) {
  const t = P[lang];
  const path = usePathname();
  const items = [
    { href: "/patient", label: t.navMeds, Icon: Pill },
    { href: "/patient/search", label: t.search, Icon: Search },
    { href: "/patient/changes", label: t.alerts, Icon: Bell },
    { href: "/patient/help", label: t.help, Icon: LifeBuoy },
  ];
  return (
    <nav className="glass fixed inset-x-3 bottom-3 z-20 mx-auto flex max-w-[440px] gap-1 px-1.5 py-1.5 shadow-[0_16px_40px_rgb(0_77_53/0.18)]">
      {items.map(({ href, label, Icon }) => {
        const active = href === "/patient" ? path === href || path.startsWith("/patient/drug") : path.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex flex-1 flex-col items-center gap-0.5 rounded-2xl px-1 py-1.5 text-center text-[11px] leading-tight font-semibold ${active ? "bg-ink text-white" : "text-muted hover:text-ink"}`}
          >
            <Icon size={20} aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
