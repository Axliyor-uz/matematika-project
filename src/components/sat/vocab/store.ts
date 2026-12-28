"use client";

import { EMPTY_SAT, type SatState } from "@/content/sat/vocab/progress";
import { EMPTY_SETS, type SetsState } from "@/content/sat/vocab/steps";
import { createStore } from "@/lib/local-store";

/** The plan, the words in review and the open group. They live in this browser, like the SAT tests. */
export const vocabulary = createStore<SatState>("sat:vocab:v1", EMPTY_SAT);

/** The steps of the sets: words, passage and quiz. A key of its own, so the saved reviews stay as they are. */
export const vocabSets = createStore<SetsState>("sat:vocab:sets:v1", EMPTY_SETS);
