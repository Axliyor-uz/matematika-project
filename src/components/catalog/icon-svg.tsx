import { useId } from "react";
import { iconToSVG } from "@iconify/utils";
import type { IconifyIcon } from "@iconify/types";

/**
 * Prefix every id (gradients, clip paths) so two emoji on one page never clash.
 * Deterministic (React `useId`), unlike Iconify's `replaceIDs`, which uses
 * Math.random and can't run during static prerendering.
 */
function prefixIDs(body: string, prefix: string) {
  const ids = [...body.matchAll(/\sid="(\S+)"/g)].map((m) => m[1]);
  for (const id of ids) {
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    body = body.replace(new RegExp(`([#;"])(${escaped})([")]|\\.[a-z])`, "g"), `$1${prefix}$2$3`);
  }
  return body;
}

/**
 * Renders an Iconify icon (Fluent UI color icons, MIT) as plain inline SVG on
 * the server — no JavaScript, no network request.
 */
export function IconSvg({
  icon,
  className,
  label,
}: {
  icon: IconifyIcon;
  className?: string;
  label?: string;
}) {
  const prefix = `e${useId().replace(/[^a-zA-Z0-9]/g, "")}-`;
  const { attributes, body } = iconToSVG(icon);
  return (
    <svg
      viewBox={attributes.viewBox}
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      dangerouslySetInnerHTML={{ __html: prefixIDs(body, prefix) }}
    />
  );
}
