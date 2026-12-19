import { cn } from "@/lib/cn";

/** Up to two initials, ignoring Uzbek apostrophes (Oʻqituvchi → O). */
export function initials(name: string) {
  return name
    .replace(/[ʻʼ'‘’]/g, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]!.toUpperCase())
    .join("");
}

/** Round initials badge. Size and font size come from `className`. */
export function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center rounded-full bg-brand font-semibold text-on-brand ring-2 ring-surface",
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}
