"use client";

import { useEffect } from "react";
import { useMeds } from "./store";
import { postSubscribe, readNotify, setNotify } from "./notify-store";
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
      if (s.email) {
        const { id, token } = s.email;
        postSubscribe({ kind: "email", id, token, dins, lang })
          .then((r) => {
            const now = readNotify();
            if (now.email?.id !== id) return;
            // the sign-up no longer exists (unsubscribed from an email, or never confirmed)
            if (r.why === "gone" || r.why === "bad-token") setNotify({ ...now, email: undefined });
            else if (r.ok && !!now.email.pending === !!r.confirmed) setNotify({ ...now, email: { ...now.email, pending: !r.confirmed } });
          })
          .catch(() => {});
      }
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
