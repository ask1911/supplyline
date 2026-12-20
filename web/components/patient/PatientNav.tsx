"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, LifeBuoy, Pill, Search } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { P } from "@/lib/patient";
import { changedOf, useUnseen } from "./seen";
import { useMeds } from "./store";
import { useLookup } from "./useLookup";

export default function PatientNav({ lang }: { lang: Lang }) {
  const t = P[lang];
  const path = usePathname();
  const { meds } = useMeds();
  const { drugs } = useLookup(meds, lang);
  const unseen = useUnseen(changedOf(drugs));
  const items = [
    { href: "/patient", label: t.navMeds, Icon: Pill },
    { href: "/patient/search", label: t.search, Icon: Search },
    { href: "/patient/changes", label: t.alerts, Icon: Bell },
    { href: "/patient/help", label: t.help, Icon: LifeBuoy },
  ];
  return (
    <nav className="fixed inset-x-3 bottom-3 z-20 mx-auto flex max-w-[440px] gap-1 rounded-full border border-line bg-card/95 p-1.5 shadow-[0_16px_40px_rgb(23_32_27/0.14)] backdrop-blur">
      {items.map(({ href, label, Icon }) => {
        const active = href === "/patient" ? path === href || path.startsWith("/patient/drug") : path.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex flex-1 flex-col items-center gap-0.5 rounded-full px-1 py-1.5 text-center text-[11px] leading-tight font-semibold ${active ? "bg-text text-white" : "text-muted hover:text-text"}`}
          >
            <span className="relative">
              <Icon size={20} aria-hidden />
              {href === "/patient/changes" && unseen > 0 && !active && (
                <span className="absolute -top-1.5 -right-2 grid min-w-4 place-items-center rounded-full bg-high px-1 text-[10px] leading-4 font-bold text-white ring-2 ring-card">
                  {unseen}
                </span>
              )}
            </span>
            {label}
            {href === "/patient/changes" && unseen > 0 && !active && <span className="sr-only">{t.unseenSr(unseen)}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
