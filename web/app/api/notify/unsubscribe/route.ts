import { notifyPage } from "@/lib/notify-page";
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
  return notifyPage(msg, { status: r.ok ? 200 : 400, lang: fr ? "fr" : "en" });
}
