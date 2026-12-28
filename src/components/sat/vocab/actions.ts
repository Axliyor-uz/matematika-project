"use client";

import { startGroup } from "@/content/sat/vocab/group";
import { SAT_INDEX } from "@/content/sat/vocab/load";
import { nextGroupKeys } from "@/content/sat/vocab/plan";
import { closeGroup, openGroup } from "@/content/sat/vocab/progress";
import { dayKey } from "@/content/sat/vocab/review";
import { vocabulary } from "./store";

/** Opens the next group of new words, when today's limit and the reviews allow it. */
export function startNext() {
  vocabulary.set((saved) => {
    const sat = closeGroup(saved);
    const keys = nextGroupKeys(sat, SAT_INDEX, dayKey());
    return keys.length > 0 ? openGroup(sat, startGroup(keys), dayKey()) : sat;
  });
}
