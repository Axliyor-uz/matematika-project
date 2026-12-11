"use client";

import { Icon } from "@iconify/react";
// Microsoft Fluent Emoji (color), MIT — bundled per icon, no network requests.
import abacus from "@iconify-icons/fluent-emoji/abacus";
import books from "@iconify-icons/fluent-emoji/books";
import clappingHands from "@iconify-icons/fluent-emoji/clapping-hands";
import glowingStar from "@iconify-icons/fluent-emoji/glowing-star";
import hundredPoints from "@iconify-icons/fluent-emoji/hundred-points";
import lightBulb from "@iconify-icons/fluent-emoji/light-bulb";
import openBook from "@iconify-icons/fluent-emoji/open-book";
import partyPopper from "@iconify-icons/fluent-emoji/party-popper";
import pointer from "@iconify-icons/fluent-emoji/backhand-index-pointing-up";
import rabbitFace from "@iconify-icons/fluent-emoji/rabbit-face";
import sparkles from "@iconify-icons/fluent-emoji/sparkles";
import starStruck from "@iconify-icons/fluent-emoji/star-struck";
import thinkingFace from "@iconify-icons/fluent-emoji/thinking-face";
import trophy from "@iconify-icons/fluent-emoji/trophy";

export const emojis = {
  abacus,
  books,
  clappingHands,
  glowingStar,
  hundredPoints,
  lightBulb,
  openBook,
  partyPopper,
  pointer,
  rabbitFace,
  sparkles,
  starStruck,
  thinkingFace,
  trophy,
};

export type EmojiName = keyof typeof emojis;

/** Rotating "well done" emoji for step feedback. */
export const cheers: EmojiName[] = ["partyPopper", "clappingHands", "starStruck", "glowingStar", "hundredPoints", "sparkles"];

export function Emoji({ name, className }: { name: EmojiName; className?: string }) {
  return <Icon icon={emojis[name]} className={className} aria-hidden="true" />;
}
