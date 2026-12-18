import { askClaude, rateLimited } from "../_lib/guard";

const SYSTEM = `You transcribe ONE line of handwritten school mathematics from an image.
Reply with ONLY a JSON object, no prose, no code fences:
{"latex": string, "ascii": string, "confidence": number}
- latex: the line as LaTeX (use \\sin, \\frac, ^, _, \\sqrt, \\begin{cases}...\\end{cases} for piecewise).
- ascii: the same line in plain text a calculator could read (x^2, sin(x), sqrt(x)).
- confidence: your honest certainty from 0 to 1. Use below 0.6 if the writing is unclear.
Transcribe exactly what is written; do not solve or simplify. If nothing mathematical is written, use "" and 0.`;

const MAX_IMAGE = 1_500_000; // characters of base64

export async function POST(request: Request) {
  if (!process.env.ANTHROPIC_API_KEY) return Response.json({ error: "no_key" }, { status: 501 });
  if (rateLimited(request)) return Response.json({ error: "rate_limited" }, { status: 429 });

  let body: { image?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "bad_request" }, { status: 400 });
  }
  const image = typeof body.image === "string" ? body.image : "";
  const match = /^data:image\/png;base64,([A-Za-z0-9+/=]+)$/.exec(image);
  if (!match || match[1].length > MAX_IMAGE) return Response.json({ error: "bad_image" }, { status: 400 });

  try {
    const text = await askClaude(SYSTEM, [
      { type: "image", source: { type: "base64", media_type: "image/png", data: match[1] } },
      { type: "text", text: "Transcribe the handwriting." },
    ]);
    // The model is told to answer with bare JSON; tolerate a stray fence anyway.
    const json = JSON.parse(text.replace(/^```(?:json)?|```$/gm, "").trim()) as Record<string, unknown>;
    return Response.json({
      latex: typeof json.latex === "string" ? json.latex : "",
      ascii: typeof json.ascii === "string" ? json.ascii : "",
      confidence: typeof json.confidence === "number" ? Math.min(1, Math.max(0, json.confidence)) : 0,
    });
  } catch {
    return Response.json({ error: "upstream_failed" }, { status: 502 });
  }
}
