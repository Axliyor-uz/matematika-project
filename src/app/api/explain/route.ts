import { askClaude, rateLimited } from "../_lib/guard";

const LANGUAGE = { uz: "Uzbek (Latin script)", ru: "Russian", en: "English" } as const;

export async function POST(request: Request) {
  if (!process.env.ANTHROPIC_API_KEY) return Response.json({ error: "no_key" }, { status: 501 });
  if (rateLimited(request)) return Response.json({ error: "rate_limited" }, { status: 429 });

  let body: { equations?: unknown; locale?: unknown; context?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "bad_request" }, { status: 400 });
  }
  const equations = Array.isArray(body.equations) ? body.equations.filter((e): e is string => typeof e === "string").slice(0, 8) : [];
  const context = typeof body.context === "string" ? body.context.slice(0, 600) : "";
  const language = LANGUAGE[body.locale as keyof typeof LANGUAGE] ?? LANGUAGE.en;
  if (!equations.length && !context) return Response.json({ error: "bad_request" }, { status: 400 });

  try {
    const text = await askClaude(
      `You are a patient maths teacher for school students. Explain the next step or the key idea in 3-5 short sentences, in ${language}. Plain text, no markdown headings.`,
      [{ type: "text", text: `Equations: ${equations.join(" ; ") || "(none)"}\n${context}` }],
      500,
    );
    return Response.json({ text });
  } catch {
    return Response.json({ error: "upstream_failed" }, { status: 502 });
  }
}
