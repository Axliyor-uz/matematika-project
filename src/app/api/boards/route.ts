import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { BOARD_DIR, MAX_BOARD_BYTES } from "../_lib/boards";
import { rateLimited } from "../_lib/guard";
import { migrate } from "@/smartboard/board/types";

/**
 * Saves a board as JSON so it can be opened through a read-only link.
 * Storage is a folder on disk (`.data/boards`): perfect for a single server or local use.
 * Serverless hosts have a read-only / temporary disk: swap `writeFile` for a database or blob store there.
 */

export async function POST(request: Request) {
  if (rateLimited(request, 10)) return Response.json({ error: "rate_limited" }, { status: 429 });
  const text = await request.text();
  if (text.length > MAX_BOARD_BYTES) return Response.json({ error: "too_large" }, { status: 413 });
  let board;
  try {
    board = migrate(JSON.parse(text));
  } catch {
    board = null;
  }
  if (!board) return Response.json({ error: "bad_board" }, { status: 400 });

  const id = crypto.randomUUID().replace(/-/g, "").slice(0, 12);
  try {
    await mkdir(BOARD_DIR, { recursive: true });
    await writeFile(path.join(BOARD_DIR, `${id}.json`), JSON.stringify(board));
  } catch {
    return Response.json({ error: "storage_unavailable" }, { status: 503 });
  }
  return Response.json({ id });
}
