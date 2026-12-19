import { RecognizerError, type MathRecognizer, type Recognition } from "./types";

/**
 * Optional MyScript Math provider, switched on with NEXT_PUBLIC_RECOGNIZER=myscript.
 * MyScript is a paid service and its keys must stay on the server, so this client only
 * talks to `/api/recognize/myscript`, which is NOT implemented here. Until someone adds that
 * route (and a licence), it reports "unavailable" and the board falls back to typing.
 */
export class MyScriptRecognizer implements MathRecognizer {
  readonly id = "myscript";

  async recognize(): Promise<Recognition> {
    throw new RecognizerError("unavailable", "MyScript is not configured");
  }
}
