import type { ReactNode } from "react";
import { cn } from "cn";
import { Skeleton } from "@/components/ui/skeleton";

const widths = {
  default: "max-w-3xl",
  narrow: "max-w-md",
} as const;

type Size = keyof typeof widths;

/**
 * The pine stage under the header. Right after a SiteHeader it joins it into
 * one surface (and the header squares its bottom corners to match). On its
 * own, it's a free-standing rounded panel. See DESIGN.md › Page Structure.
 */
export function Stage({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <section
      data-slot="page-hero"
      className={cn(
        "surface-stage mx-2 mt-2 rounded-2xl sm:mx-3 sm:mt-3 [header+main_&]:-mt-px [header+main_&]:rounded-t-none",
        className,
      )}
    >
      {children}
    </section>
  );
}

/**
 * The top of every page: the stage with the page's title in white. PageBody's
 * cards overlap its bottom edge. Leave `title` out to draw a loading
 * placeholder instead of the heading.
 */
export function PageHero({
  kicker,
  title,
  description,
  actions,
  children,
  size = "default",
}: {
  kicker?: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
  size?: Size;
}) {
  return (
    <Stage>
      <div className={cn("mx-auto flex w-full flex-col gap-4 px-4 pt-6 pb-20 sm:pt-10 sm:pb-24", widths[size])}>
        {kicker ? <p className="type-kicker text-muted-foreground">{kicker}</p> : null}
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
          {title === undefined ? (
            <Skeleton className="h-10 w-2/3 rounded-full" />
          ) : (
            <h1 className="type-title min-w-0 break-words">{title}</h1>
          )}
          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </div>
        {description ? <p className="type-lead max-w-2xl text-muted-foreground">{description}</p> : null}
        {children}
      </div>
    </Stage>
  );
}

/** The page's cards, pulled up over the bottom of the PageHero. */
export function PageBody({ children, size = "default" }: { children: ReactNode; size?: Size }) {
  return (
    <div
      data-slot="page-body"
      className={cn("relative mx-auto -mt-14 flex w-full flex-col gap-6 px-4 pb-16", widths[size])}
    >
      {children}
    </div>
  );
}
