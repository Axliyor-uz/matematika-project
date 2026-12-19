/**
 * Tiny in-memory rate limiter (per client IP, sliding minute) for the board's API routes.
 * It resets when the server restarts and is per instance; use a shared store (Redis) if you
 * run several instances.
 */
const hits = new Map<string, number[]>();

export function rateLimited(request: Request, limit = 20, windowMs = 60_000): boolean {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
  return recent.length > limit;
}

export const MODEL = () => process.env.LLM_MODEL || "claude-sonnet-5-5";

/** Calls the Messages API with the server-side key. Returns the first text block. */
export async function askClaude(system: string, content: unknown[], maxTokens = 400): Promise<string> {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY ?? "",
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({ model: MODEL(), max_tokens: maxTokens, system, messages: [{ role: "user", content }] }),
    signal: AbortSignal.timeout(25_000),
  });
  if (!res.ok) throw new Error(`upstream ${res.status}`);
  const data = (await res.json()) as { content?: { type: string; text?: string }[] };
  return data.content?.find((b) => b.type === "text")?.text ?? "";
}
