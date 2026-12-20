import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { checkNote } from "./note-check";
import { factStrings, templateNote, type NoteFacts } from "./note";

/* Optional AI rewording of the patient note. OFF unless ANTHROPIC_API_KEY is set (it costs money).
   The AI gets only the facts and the template; its text must pass checkNote() or we use the template. */

export const aiEnabled = () => !!process.env.ANTHROPIC_API_KEY;

const SYSTEM = `You rewrite short notes that a Canadian pharmacist gives to a patient about a medication supply problem.

Rules:
- Use only the facts given. Do not add any number, date, dose, strength, percentage or time estimate that is not in the facts. You may mention 811 and 911.
- Never tell the patient to stockpile, stock up, buy extra or refill early. Say there is no need to buy extra.
- Never tell the patient to stop or change a medication on their own; changes go through the pharmacist or doctor.
- Do not mention risk scores, models or predictions.
- Write in the requested language only (en = English, fr = Canadian French).
- "simple" reading level: short sentences, everyday words, about grade 6. "standard": clear, plain language.
- Keep it under 150 words. Plain text, no markdown, no headings, no greeting or signature.
- Reply with the note text only.`;

export type NoteResult = { text: string; source: "ai" | "template"; why?: string };

export async function aiNote(f: NoteFacts): Promise<NoteResult> {
  const template = templateNote(f);
  if (!aiEnabled()) return { text: template, source: "template", why: "ai-off" };

  try {
    const client = new Anthropic();
    const res = await client.beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 2000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low" },
      system: SYSTEM,
      messages: [
        {
          role: "user",
          content: `Language: ${f.lang}\nReading level: ${f.reading}\n\nFacts (JSON):\n${JSON.stringify(f, null, 2)}\n\nCurrent template note (rewrite it to be warmer and clearer, same facts):\n${template}`,
        },
      ],
    });
    if (res.stop_reason === "refusal" || res.stop_reason === "max_tokens") {
      return { text: template, source: "template", why: `ai-${res.stop_reason}` };
    }
    const text = res.content
      .flatMap((b) => (b.type === "text" ? [b.text] : []))
      .join("")
      .trim();
    const check = checkNote(text, factStrings(f));
    if (!check.ok) return { text: template, source: "template", why: `ai-check-failed: ${check.problems.join("; ")}` };
    return { text, source: "ai" };
  } catch (e) {
    if (e instanceof Anthropic.APIError) {
      return { text: template, source: "template", why: `ai-error ${e.status ?? ""}` };
    }
    return { text: template, source: "template", why: "ai-error" };
  }
}
