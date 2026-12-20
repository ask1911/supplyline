"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AlertTriangle, BarChart3, Eye } from "lucide-react";

type Item = { href: string; label: string; icon: "watch" | "short" | "proof"; count?: number };

const ICONS = { watch: Eye, short: AlertTriangle, proof: BarChart3 };

export default function SideNav({ items }: { items: Item[] }) {
  const path = usePathname();
  return (
    <nav className="flex flex-col gap-1">
      {items.map((it) => {
        const active = it.href === "/pharmacist" ? path === it.href || path.startsWith("/pharmacist/drug") : path.startsWith(it.href);
        const Icon = ICONS[it.icon];
        return (
          <Link
            key={it.href}
            href={it.href}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-full px-4 py-2.5 text-[15px] font-medium transition-colors ${
              active ? "bg-white text-ink shadow-[0_6px_16px_rgb(0_30_20/0.25)]" : "text-white hover:bg-white/15"
            }`}
          >
            <Icon size={18} aria-hidden />
            <span className="flex-1">{it.label}</span>
            {it.count !== undefined && (
              <span className={`rounded-full px-2 py-0.5 text-[12px] font-semibold ${active ? "bg-soft text-ink" : "bg-white/20 text-white"}`}>
                {it.count}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
