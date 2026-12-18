import path from "node:path";

/** Where shared boards are stored (see the note in `boards/route.ts`). */
export const BOARD_DIR = path.join(process.cwd(), ".data", "boards");
export const MAX_BOARD_BYTES = 4_000_000;
