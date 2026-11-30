import type { ReactNode } from "react";
import { cn } from "cn";

/**
 * A kraft-paper gift tag hanging from its twine: the app's signature object.
 * The hole is punched for real (a mask), so whatever sits behind shows through.
 * Tilt it a little with `className` (`rotate-2`, `-rotate-3`): hand-tied tags
 * never hang straight. See DESIGN.md › Gift tags.
 */
export function GiftTag({
  className,
  twine = "short",
  children,
}: {
  className?: string;
  twine?: "short" | "long";
  children: ReactNode;
}) {
  return (
    <div className={cn("relative flex origin-top flex-col drop-shadow-tag", twine === "long" ? "pt-24" : "pt-10", className)}>
      <span
        aria-hidden
        className={cn("absolute top-0 left-1/2 w-0.5 -translate-x-1/2 bg-twine", twine === "long" ? "h-31" : "h-17")}
      />
      <span
        aria-hidden
        className={cn(
          "absolute left-1/2 z-10 size-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-gold",
          twine === "long" ? "top-31" : "top-17",
        )}
      />
      <div className="tag-shape flex flex-col gap-2 rounded-b-md bg-kraft px-6 pt-14 pb-6 text-kraft-ink">
        {children}
      </div>
    </div>
  );
}
