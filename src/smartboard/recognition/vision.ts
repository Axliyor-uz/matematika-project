import { asRecognition, RecognizerError, type MathRecognizer, type Recognition, type RecognizeInput } from "./types";

/**
 * Sends the handwriting image to our own backend (`/api/recognize`), which holds the LLM key
 * and answers with strict JSON {latex, ascii, confidence}. No key ever reaches the browser.
 */
export class VisionLLMRecognizer implements MathRecognizer {
  readonly id = "vision-llm";

  constructor(private endpoint = "/api/recognize") {}

  async recognize({ image, locale }: RecognizeInput): Promise<Recognition> {
    let res: Response;
    try {
      res = await fetch(this.endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ image, locale }),
      });
    } catch {
      throw new RecognizerError("failed", "network");
    }
    if (res.status === 501) throw new RecognizerError("unavailable");
    if (res.status === 429) throw new RecognizerError("rate_limited");
    if (!res.ok) throw new RecognizerError("failed", `status ${res.status}`);
    return asRecognition(await res.json());
  }
}
