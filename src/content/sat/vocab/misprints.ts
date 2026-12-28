/**
 * Mistakes of the book in its marked words: a missing space, a mark on two words, or a wrong form ("can hampered").
 * A learner would learn them as they stand, so they are corrected when a set is read. The files in data/ stay as they
 * are in the book, and a test checks that every correction still finds its text.
 */
import type { SatSetFile } from "./words";

export const MISPRINTS: Record<string, readonly (readonly [printed: string, right: string])[]> = {
  "cp-05": [
    ["mis*construed*", "*misconstrued*"],
    ["communities are *recollection* passed", "communities are *recollections* passed"],
  ],
  "cp-07": [
    ["*Rememberance*", "*Remembrance*"],
    ["a *consolidate* effort", "a *consolidated* effort"],
    ["By *expend* resources", "By *expending* resources"],
  ],
  "cp-08": [
    ["were *subjugate* to", "were *subjugated* to"],
    ["from a *yearn* to", "from a *yearning* to"],
    ["been *articulate* by", "been *articulated* by"],
  ],
  "cp-09": [["The *implication* of their victories", "The *implications* of their victories"]],
  "cp-11": [["*orante*", "*ornate*"]],
  "cp-13": [
    ["Each line *reverberate* with", "Each line *reverberates* with"],
    ["often *miser* realities", "often *miserly* realities"],
  ],
  "cp-14": [["held a *reminisce* for", "held a *reminiscence* for"]],
  "cp-15": [
    ["that *underscore* the", "that *underscores* the"],
    ["further *underscore* its", "further *underscoring* its"],
    ["is *sustain* across", "is *sustained* across"],
  ],
  "cp-16": [["The *oscillate* nature", "The *oscillating* nature"]],
  "st-04": [["*man knowledgeable*", "man *knowledgeable*"]],
  "st-06": [["*implys*", "*implies*"]],
  "st-11": [
    ["*on appeal*", "on *appeal*"],
    ["*an opportune*", "an *opportune*"],
    ["*cold reception*", "cold *reception*"],
  ],
  "st-12": [["*through overreach*", "through *overreach*"]],
  "st-13": [["can *compelled by*", "can be *compelled by*"]],
  "st-14": [["*reluctantlyacquiesced*", "*reluctantly* *acquiesced*"]],
  "st-18": [
    ["*shapeing*", "*shaping*"],
    ["*accrete* ion", "*accretion*"],
  ],
  "st-22": [["*contingent to*", "*contingent on*"]],
  "st-25": [
    ["will *hampered* your", "will *hamper* your"],
    ["directly and *surmounted* it", "directly and *surmount* it"],
    ["A well-placed *deterrents to*", "A well-placed *deterrent to*"],
  ],
  "st-27": [
    ["can *catalyzed* events", "can *catalyze* events"],
    ["that *wrought by* it", "that *wrought* it"],
  ],
  "st-28": [["some merely *distorts* an", "some merely *distort* an"]],
  "st-29": [["genuinely *corresponded to* each", "genuinely *correspond to* each"]],
  "st-30": [["to treat as *dissociate from* things", "to treat as *dissociated from* each other things"]],
  "st-32": [
    ["is to *resisted*", "is to *resist*"],
    ["To *resolved* a", "To *resolve* a"],
  ],
  "st-33": [["*be interchangeable*", "be *interchangeable*"]],
};

/** A set with the misprints of its passage corrected. */
export function corrected(file: SatSetFile): SatSetFile {
  const fixes = MISPRINTS[file.id];
  if (!fixes) return file;
  const paragraphs = file.passage.paragraphs.map((text) => fixes.reduce((now, [printed, right]) => now.replace(printed, right), text));
  return { ...file, passage: { ...file.passage, paragraphs } };
}
