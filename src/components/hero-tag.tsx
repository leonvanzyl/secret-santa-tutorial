"use client";

import { useEffect, useState } from "react";
import { GiftTag } from "@/components/gift-tag";

/** Who the tag on the landing page keeps turning out to be for. */
const names = [
  "Gran",
  "Uncle Pete",
  "Dave from accounts",
  "Mia (size M, not yellow)",
  "Your sister's new boyfriend",
  "Coach Thandi",
];

/**
 * The landing page's one orchestrated moment: a gift tag drops in on its twine,
 * swings to rest, then keeps flipping to a new name. It pauses while pointed at
 * and stays still for anyone who prefers reduced motion.
 */
export function HeroTag({ className }: { className?: string }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % names.length), 2600);
    return () => window.clearInterval(timer);
  }, [paused]);

  return (
    <div
      aria-hidden
      className={className}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
    >
      <GiftTag twine="long" className="w-72 animate-tag-drop [animation-delay:250ms]">
        <span className="type-kicker">To:</span>
        <span key={index} className="min-h-21 animate-tag-flip type-name">
          {names[index]}
        </span>
        <span className="perforated mt-2 pt-3 text-base">
          From: <strong>Secret Santa</strong>
        </span>
      </GiftTag>
    </div>
  );
}
