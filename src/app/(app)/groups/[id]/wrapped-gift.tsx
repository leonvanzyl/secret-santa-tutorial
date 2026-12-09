"use client";

import { GiftIcon } from "lucide-react";
import { type ReactNode, useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { burstConfetti } from "@/lib/confetti";

const PREFIX = "gift-opened";

/**
 * Who opened which draw on this browser: the group, the person looking and the
 * draw. Someone else signing in on the same device, or a redraw, starts wrapped.
 * Never the match: no receiver name or id goes into the key or the value.
 */
const storageKey = (groupId: string, memberId: string, drawnAt: string) =>
  `${PREFIX}:${groupId}:${memberId}:${drawnAt}`;

function readOpened(key: string) {
  try {
    return localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

function rememberOpened(groupId: string, memberId: string, key: string) {
  try {
    // Forget this person's earlier draws in this group, and the old group-only flag.
    const earlierDraws = `${PREFIX}:${groupId}:${memberId}:`;
    const stale: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k !== key && (k === `${PREFIX}:${groupId}` || k.startsWith(earlierDraws))) stale.push(k);
    }
    for (const k of stale) localStorage.removeItem(k);
    localStorage.setItem(key, "1");
  } catch {
    // Storage can be blocked. It opens anyway; it just won't remember.
  }
}

const noSubscribe = () => () => {};

/**
 * Your match arrives wrapped. Opening it slides the ribbon off, throws a little
 * confetti and reveals who you're buying for, then moves focus to that name so
 * keyboard and screen-reader users hear it. This browser remembers that this
 * person opened this draw. Wrapped also means nobody reads it over your shoulder.
 * See DESIGN.md › Your match.
 */
export function WrappedGift({
  groupId,
  memberId,
  drawnAt,
  matchName,
  children,
}: {
  groupId: string;
  /** The viewer's own membership, never the match's. */
  memberId: string;
  /** When names were drawn (ISO). A redraw is a new gift. */
  drawnAt: string;
  matchName: string;
  children: ReactNode;
}) {
  const key = storageKey(groupId, memberId, drawnAt);
  const openedBefore = useSyncExternalStore(noSubscribe, () => readOpened(key), () => false);
  const [openedKey, setOpenedKey] = useState<string | null>(null);
  const justOpened = openedKey === key;
  const buttonRef = useRef<HTMLButtonElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const open = openedBefore || justOpened;

  function unwrap() {
    const box = buttonRef.current?.getBoundingClientRect();
    // Render the opened gift now, so the name is no longer inert and can take
    // focus from the button that's about to disappear.
    flushSync(() => setOpenedKey(key));
    headingRef.current?.focus();
    rememberOpened(groupId, memberId, key);
    burstConfetti(box ? { x: box.left + box.width / 2, y: box.top } : undefined);
  }

  return (
    <Card variant="gift" data-testid="my-match" className={cn("relative", !open && "min-h-72")}>
      {/* What's inside. Hidden from everyone, screen readers included, until opened. */}
      <div inert={!open} className={cn("flex flex-col gap-6", open ? (justOpened ? "animate-pop [animation-delay:350ms]" : "") : "invisible")}>
        <CardHeader>
          {/* One heading, so focusing it reads "You're buying for <name>". */}
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="-m-2 flex flex-col gap-2 rounded-lg p-2 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span className="type-kicker text-muted-foreground">You&apos;re buying for</span>{" "}
            <span className="type-title break-words">{matchName}</span>
          </h2>
        </CardHeader>
        {children}
      </div>

      {/* The wrapping: two ribbons and a bow. */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <span
          className={cn(
            "absolute inset-y-0 left-2/3 w-8 -translate-x-1/2 bg-ribbon transition-[translate,opacity] duration-700 ease-out-soft",
            open && "translate-y-full opacity-0",
          )}
        />
        <span
          className={cn(
            "absolute inset-x-0 top-1/3 h-8 -translate-y-1/2 bg-ribbon transition-[translate,opacity] duration-700 ease-out-soft",
            open && "translate-x-full opacity-0",
          )}
        />
        <svg
          viewBox="0 0 120 80"
          className={cn(
            "absolute top-1/3 left-2/3 w-44 -translate-1/2 fill-ribbon stroke-ribbon-shade transition-[scale,rotate,opacity] duration-500 ease-spring",
            open && "scale-0 rotate-45 opacity-0",
          )}
        >
          <path d="M60 40 C40 10 8 8 10 32 C12 52 44 48 60 40Z" strokeWidth="3" />
          <path d="M60 40 C80 10 112 8 110 32 C108 52 76 48 60 40Z" strokeWidth="3" />
          <path d="M60 40 L44 76 L52 74 L58 80Z M60 40 L76 76 L68 74 L62 80Z" className="fill-ribbon-shade" />
          <circle cx="60" cy="40" r="10" className="fill-ribbon-shade" />
        </svg>
      </div>

      {open ? null : (
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-start gap-4 px-6 pb-6">
          <p className="type-heading max-w-60">Names are drawn. Who did you get?</p>
          <Button ref={buttonRef} size="lg" onClick={unwrap}>
            <GiftIcon data-icon="inline-start" />
            Unwrap it
          </Button>
        </div>
      )}
    </Card>
  );
}
