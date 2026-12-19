import { cn } from "@/lib/cn";

/** Difficulty as one, two or three filled bars. */
export function Pips({ level, label }: { level: number; label?: string }) {
  return (
    <span className="flex shrink-0 gap-0.5" role="img" aria-label={label ?? `${level}/3`}>
      {[1, 2, 3].map((i) => (
        <span key={i} className={cn("h-3 w-1.5 rounded-full", i <= level ? "bg-ink-2" : "bg-line")} />
      ))}
    </span>
  );
}
