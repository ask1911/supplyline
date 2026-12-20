"use client";

import { useEffect } from "react";
import { useMeds } from "./store";
import { postSubscribe, readNotify } from "./notify-store";
import type { Lang } from "@/lib/i18n";

/** When the saved medications or the language change, update this phone's notification sign-ups to match. */
export default function NotifySync({ lang }: { lang: Lang }) {
  const { meds } = useMeds();
  const key = meds.join(",");
  useEffect(() => {
    const s = readNotify();
    if (!s.push && !s.email) return;
    const dins = key ? key.split(",") : [];
    const id = setTimeout(async () => {
      if (s.email) postSubscribe({ kind: "email", email: s.email.address, consent: true, dins, lang }).catch(() => {});
      if (s.push && "serviceWorker" in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        const sub = await reg?.pushManager.getSubscription();
        if (sub) postSubscribe({ kind: "push", subscription: sub.toJSON(), dins, lang }).catch(() => {});
      }
    }, 800);
    return () => clearTimeout(id);
  }, [key, lang]);
  return null;
}
