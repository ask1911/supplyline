"use client";

import { useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";

export type Looked = {
  din: string;
  name: string;
  line: string;
  maker: string;
  status: string;
  level: string;
  replacements: number;
  prev: string | null;
};

/** Fetch the current status of a list of DINs. Only the DINs are sent. */
export function useLookup(dins: string[], lang: Lang) {
  const key = dins.join(",");
  const [state, setState] = useState<{ key: string; drugs: Record<string, Looked> } | null>(null);

  useEffect(() => {
    if (!key) return;
    let live = true;
    fetch("/api/lookup", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ dins: key.split(","), lang }),
    })
      .then((r) => r.json())
      .then((j) => live && setState({ key: `${key}|${lang}`, drugs: j.drugs ?? {} }))
      .catch(() => live && setState({ key: `${key}|${lang}`, drugs: {} }));
    return () => {
      live = false;
    };
  }, [key, lang]);

  if (!key) return { loading: false, drugs: {} as Record<string, Looked> };
  const fresh = state?.key === `${key}|${lang}`;
  return { loading: !fresh, drugs: fresh ? state!.drugs : {} };
}
