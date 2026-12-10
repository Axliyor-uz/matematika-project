"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { StepApi } from "../lesson-player";
import { Panel } from "../parts";
import { Picture } from "../picture";
import { Tile } from "../tile";

type Way = "left" | "right" | null;
const next: Record<string, Way> = { null: "right", right: "left", left: null };

/** Draw arrows in the boxes: each tap turns a box to → , then ← , then empty. */
export function ArrowsStep({
  boxes,
  right,
  left,
  check,
  fail,
  api,
}: {
  boxes: number;
  right: number;
  left: number;
  check: string;
  fail: string;
  api: StepApi;
}) {
  const [ways, setWays] = useState<Way[]>(() => Array.from({ length: boxes }, () => null));
  const [solved, setSolved] = useState(false);
  const count = (w: Way) => ways.filter((x) => x === w).length;

  const submit = () => {
    if (count("right") === right && count("left") === left) {
      setSolved(true);
      return api.done();
    }
    api.fail(fail);
  };

  return (
    <div className="mx-auto max-w-3xl">
      <Panel className="items-center py-6 sm:py-8">
        <div className="grid w-full grid-cols-5 gap-2 sm:gap-4">
          {ways.map((w, i) => (
            <Tile
              key={i}
              label={String(i + 1)}
              state={solved ? "right" : "idle"}
              onClick={() => setWays(ways.map((x, j) => (j === i ? next[String(x)] : x)))}
              className="aspect-4/3 w-full border-good"
            >
              {w && <Picture pic={{ kind: "arrow", dir: w }} className="size-full" />}
            </Tile>
          ))}
        </div>
      </Panel>
      <Button variant="game" size="game" disabled={solved || ways.every((w) => !w)} onClick={submit} className="mx-auto mt-6 flex w-full max-w-xs">
        {check}
      </Button>
    </div>
  );
}
