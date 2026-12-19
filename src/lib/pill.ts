/**
 * Pill button recipes, shared by links and buttons.
 * A solid strip under the pill makes it look pressable; on press it sinks 2px.
 * Compose: cn(pill.base, pill.md, pill.primary).
 */
export const pill = {
  base: "group inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap select-none transition-[background-color,box-shadow,translate,color] duration-150 ease-out",
  md: "h-11 px-5 text-[15px]",
  lg: "h-12 px-6 text-base",
  primary:
    "bg-brand text-on-brand shadow-[0_3px_0_0_var(--color-brand-active)] hover:bg-brand-hover active:translate-y-[2px] active:shadow-[0_1px_0_0_var(--color-brand-active)]",
  secondary:
    "bg-surface text-ink ring-1 ring-line-strong shadow-[0_3px_0_0_var(--color-line-strong)] hover:bg-sunken active:translate-y-[2px] active:shadow-[0_1px_0_0_var(--color-line-strong)]",
};
