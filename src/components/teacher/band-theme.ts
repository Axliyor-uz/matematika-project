import type { Band } from "@/content/education";

/**
 * Each school stage keeps one colour family across its teacher pages:
 * 1–4 warm, 5–9 green, 10–11 blue. Full class names, so Tailwind sees them.
 */
export const bandTheme: Record<
  Band,
  { soft: string; solid: string; ink: string; text: string; ring: string; wash: string; glow: string; hoverRow: string; pill: string; chip: string }
> = {
  primary: {
    soft: "bg-warm-soft",
    solid: "bg-warm text-white",
    ink: "text-warm-ink",
    text: "text-warm",
    ring: "ring-warm/25",
    wash: "bg-[linear-gradient(135deg,var(--color-warm-soft),var(--color-surface)_70%)]",
    glow: "bg-warm/15",
    hoverRow: "hover:bg-warm-soft/50",
    pill: "hover:bg-warm-soft hover:ring-warm/30",
    chip: "group-hover/pill:bg-warm group-hover/pill:text-white",
  },
  lower: {
    soft: "bg-school-soft",
    solid: "bg-school text-white",
    ink: "text-school-ink",
    text: "text-school",
    ring: "ring-school/25",
    wash: "bg-[linear-gradient(135deg,var(--color-school-soft),var(--color-surface)_70%)]",
    glow: "bg-school/15",
    hoverRow: "hover:bg-school-soft/50",
    pill: "hover:bg-school-soft hover:ring-school/30",
    chip: "group-hover/pill:bg-school group-hover/pill:text-white",
  },
  upper: {
    soft: "bg-uni-soft",
    solid: "bg-uni text-white",
    ink: "text-uni-ink",
    text: "text-uni",
    ring: "ring-uni/25",
    wash: "bg-[linear-gradient(135deg,var(--color-uni-soft),var(--color-surface)_70%)]",
    glow: "bg-uni/15",
    hoverRow: "hover:bg-uni-soft/50",
    pill: "hover:bg-uni-soft hover:ring-uni/30",
    chip: "group-hover/pill:bg-uni group-hover/pill:text-white",
  },
};
