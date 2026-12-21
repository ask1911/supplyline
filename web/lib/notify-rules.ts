/* Pure rules for notification sign-ups, unit-tested in notify-rules.test.ts. */

/** Push services run by browser makers. Anything else is refused, so our server can't be made to call other addresses. */
const PUSH_HOSTS = ["fcm.googleapis.com", "push.services.mozilla.com", "push.apple.com", "notify.windows.com"];

export function pushEndpointOk(endpoint: string): boolean {
  if (endpoint.length > 1000) return false;
  try {
    const u = new URL(endpoint);
    return u.protocol === "https:" && !u.port && !u.username && PUSH_HOSTS.some((h) => u.hostname === h || u.hostname.endsWith(`.${h}`));
  } catch {
    return false;
  }
}

const WEEK = 7 * 24 * 3600 * 1000;

/** What the monthly send does with a sign-up: only confirmed emails are ever sent to. */
export function sendRule(sub: { kind: "push" | "email"; confirmed?: string; created: string }, now: number): "send" | "wait" | "delete" {
  if (sub.kind === "push" || sub.confirmed) return "send";
  return now - Date.parse(sub.created) > WEEK ? "delete" : "wait";
}
