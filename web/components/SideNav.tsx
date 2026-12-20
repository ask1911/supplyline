"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AlertTriangle, BarChart3, Bell, Boxes, Eye } from "lucide-react";

type Item = { href: string; label: string; icon: "watch" | "short" | "proof" | "stock" | "alerts"; count?: number };

const ICONS = { watch: Eye, short: AlertTriangle, proof: BarChart3, stock: Boxes, alerts: Bell };

export default function SideNav({ items }: { items: Item[] }) {
  const path = usePathname();
  return (
    <nav className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0">
      {items.map((it) => {
        const active = it.href === "/pharmacist" ? path === it.href || path.startsWith("/pharmacist/drug") : path.startsWith(it.href);
        const Icon = ICONS[it.icon];
        return (
          <Link
            key={it.href}
            href={it.href}
            aria-current={active ? "page" : undefined}
            className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-2 text-[14px] font-medium transition-colors lg:gap-3 lg:px-4 lg:py-2.5 lg:text-[15px] ${
              active ? "bg-white text-ink shadow-[0_6px_16px_rgb(0_30_20/0.25)]" : "text-white hover:bg-white/15"
            }`}
          >
            <Icon size={18} aria-hidden />
            <span className="lg:flex-1">{it.label}</span>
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
