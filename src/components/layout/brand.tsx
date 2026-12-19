import Image from "next/image";
import seal from "../../../public/brand/seal.png";
import { cn } from "@/lib/cn";

/**
 * Institute mark: the round seal on a white disc (it stays legible in the
 * dark theme too) and the name in two lines set in one style.
 *
 * The seal is a pre-trimmed 192px PNG (4× its 48px box), served as is: no
 * re-encoding and no CSS upscaling, so the fine line work stays crisp.
 */
export function Brand({
  lines,
  preload = false,
  className,
  textClassName,
}: {
  lines: string[];
  /** Preload the seal (header, above the fold). */
  preload?: boolean;
  className?: string;
  /** Extra classes for the two-line name, e.g. to hide it on very narrow screens. */
  textClassName?: string;
}) {
  const [first, second] = lines;
  return (
    <span className={cn("flex min-w-0 items-center gap-2.5 sm:gap-3", className)}>
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white p-[3px] sm:size-12 shadow-[0_1px_2px_rgb(0_0_0/0.06)] ring-1 ring-black/[0.06] dark:ring-white/15">
        <Image src={seal} alt="" unoptimized preload={preload} className="size-full" />
      </span>
      <span className={cn("flex min-w-0 flex-col text-[14px] leading-[1.25] font-semibold tracking-[-0.012em] text-ink sm:text-[15px]", textClassName)}>
        <span className="truncate">{first}</span>
        <span className="truncate">{second}</span>
      </span>
    </span>
  );
}
