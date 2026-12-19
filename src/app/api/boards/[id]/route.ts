import { readFile } from "node:fs/promises";
import path from "node:path";
import { BOARD_DIR } from "../../_lib/boards";

export async function GET(_request: Request, ctx: RouteContext<"/api/boards/[id]">) {
  const { id } = await ctx.params;
  if (!/^[a-f0-9]{12}$/.test(id)) return Response.json({ error: "not_found" }, { status: 404 });
  try {
    const file = await readFile(path.join(BOARD_DIR, `${id}.json`), "utf8");
    return new Response(file, { headers: { "content-type": "application/json", "cache-control": "no-store" } });
  } catch {
    return Response.json({ error: "not_found" }, { status: 404 });
  }
}
