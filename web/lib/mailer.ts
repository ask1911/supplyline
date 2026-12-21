import "server-only";

/* Sending email needs a Resend key AND a verified sender address on a domain we own (ALERT_FROM).
   With only a key, Resend delivers to the account owner and nobody else, so we treat that as off. */

export const emailReady = () => !!process.env.RESEND_API_KEY && !!process.env.ALERT_FROM;

export async function sendMail(m: { to: string; subject: string; html: string; text: string; unsubscribe?: string }) {
  if (!emailReady()) return { ok: false, status: 503 };
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.ALERT_FROM,
        to: [m.to],
        subject: m.subject,
        html: m.html,
        text: m.text,
        ...(m.unsubscribe ? { headers: { "List-Unsubscribe": `<${m.unsubscribe}>` } } : {}),
      }),
    });
    return { ok: r.ok, status: r.status };
  } catch {
    return { ok: false, status: 502 };
  }
}
