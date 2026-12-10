"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { SpeakerHighIcon } from "@phosphor-icons/react";
import type { Locale } from "@/i18n/config";
import { Button } from "@/components/ui/button";
import { useSpeech } from "./use-speech";

/** The task of a picture game, in big letters — and read aloud where the device can. */
export function Prompt({ text, locale, label, children }: { text: string; locale: Locale; label: string; children?: ReactNode }) {
  const say = useSpeech(locale);
  return (
    <motion.div key={text} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-center gap-3 text-center">
      <h2 className="font-book text-2xl font-black text-balance sm:text-3xl">{text}</h2>
      {children}
      {say && (
        <Button variant="game-soft" size="game-icon" onClick={() => say(text)} aria-label={label} className="shrink-0">
          <SpeakerHighIcon weight="bold" />
        </Button>
      )}
    </motion.div>
  );
}
