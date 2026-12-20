import { deleteSub, storeReady, tokenOk, type Kind } from "@/lib/subscribers";

/* Unsubscribe: deletes the sign-up file.
   POST {kind, id, token} from the app, or GET ?k=email&id=…&t=… from the link in each monthly email. */

async function run(kind: string, id: string, token: string) {
  if (!storeReady()) return { ok: false, why: "not-configured" };
  if ((kind !== "push" && kind !== "email") || !/^[a-f0-9]{32}$/.test(id) || !tokenOk(id, token)) return { ok: false, why: "bad-link" };
  await deleteSub(kind as Kind, id);
  return { ok: true };
}

export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const r = await run(String(b.kind), String(b.id), String(b.token));
  return Response.json(r, { status: r.ok ? 200 : 400 });
}

export async function GET(req: Request) {
  const u = new URL(req.url);
  const r = await run(u.searchParams.get("k") ?? "", u.searchParams.get("id") ?? "", u.searchParams.get("t") ?? "");
  const fr = u.searchParams.get("l") === "fr";
  const msg = r.ok
    ? fr
      ? "Vous êtes désabonné. Votre adresse a été supprimée."
      : "You’re unsubscribed. Your address has been deleted."
    : fr
      ? "Ce lien ne fonctionne pas ou vous êtes déjà désabonné."
      : "This link doesn’t work, or you’re already unsubscribed.";
  return new Response(
    `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Supplyline</title><body style="font-family:system-ui,sans-serif;background:#f5f3ee;color:#17201b;display:grid;place-items:center;min-height:100vh;margin:0"><div style="background:#fff;border:1px solid #e7e3da;border-radius:20px;padding:28px 32px;max-width:420px;text-align:center"><p style="font-size:18px;font-weight:600;margin:0 0 16px">${msg}</p><a href="/patient" style="color:#0b6b4a;font-weight:600">Supplyline</a></div></body>`,
    { status: r.ok ? 200 : 400, headers: { "content-type": "text/html; charset=utf-8" } },
  );
}
