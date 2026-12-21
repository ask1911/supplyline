/** Small stand-alone page for the links in our emails (confirm, unsubscribe). `msg` must be our own fixed text. */
export function notifyPage(msg: string, opts: { status?: number; lang?: "en" | "fr"; button?: { label: string; action: string } } = {}) {
  const form = opts.button
    ? `<form method="post" action="${opts.button.action.replace(/&/g, "&amp;").replace(/"/g, "&quot;")}"><button style="border:0;border-radius:999px;background:#0b6b4a;color:#fff;font:600 16px system-ui,sans-serif;padding:12px 22px;margin:0 0 18px;cursor:pointer">${opts.button.label}</button></form>`
    : "";
  return new Response(
    `<!doctype html><html lang="${opts.lang ?? "en"}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Supplyline</title><body style="font-family:system-ui,sans-serif;background:#f5f3ee;color:#17201b;display:grid;place-items:center;min-height:100vh;margin:0"><main style="background:#fff;border:1px solid #e7e3da;border-radius:20px;padding:28px 32px;max-width:420px;text-align:center"><p style="font-size:18px;font-weight:600;margin:0 0 16px">${msg}</p>${form}<a href="/patient" style="color:#0b6b4a;font-weight:600">Supplyline</a></main></body></html>`,
    { status: opts.status ?? 200, headers: { "content-type": "text/html; charset=utf-8", "referrer-policy": "no-referrer" } },
  );
}
