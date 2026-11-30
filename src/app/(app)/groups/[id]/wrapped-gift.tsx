"use client";

import { GiftIcon } from "lucide-react";
import { type ReactNode, useRef, useState, useSyncExternalStore } from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { burstConfetti } from "@/lib/confetti";

const storageKey = (groupId: string) => `gift-opened:${groupId}`;

function readOpened(groupId: string) {
  try {
    return localStorage.getItem(storageKey(groupId)) === "1";
  } catch {
    return false;
  }
}

const noSubscribe = () => () => {};

/**
 * Your match arrives wrapped. Opening it slides the ribbon off, throws a little
 * confetti and reveals who you're buying for. This browser remembers that it
 * was opened. Wrapped also means nobody reads it over your shoulder.
 * See DESIGN.md › Your match.
 */
export function WrappedGift({ groupId, children }: { groupId: string; children: ReactNode }) {
  const openedBefore = useSyncExternalStore(noSubscribe, () => readOpened(groupId), () => false);
  const [justOpened, setJustOpened] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const open = openedBefore || justOpened;

  function unwrap() {
    setJustOpened(true);
    try {
      localStorage.setItem(storageKey(groupId), "1");
    } catch {
      // Storage can be blocked. It opens anyway; it just won't remember.
    }
    const box = buttonRef.current?.getBoundingClientRect();
    burstConfetti(box ? { x: box.left + box.width / 2, y: box.top } : undefined);
  }

  return (
    <Card variant="gift" data-testid="my-match" className={cn("relative", !open && "min-h-72")}>
      {/* What's inside. Hidden from everyone, screen readers included, until opened. */}
      <div inert={!open} className={cn("flex flex-col gap-6", open ? (justOpened ? "animate-pop [animation-delay:350ms]" : "") : "invisible")}>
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
