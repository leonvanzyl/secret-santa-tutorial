import { cn } from "cn";

/**
 * A light, slow snowfall for the stage, like the soft flakes in the reference.
 * Positions come from the index, not Math.random, so the server and browser
 * agree. The base styles stop it for anyone who prefers reduced motion.
 */
const flakes = Array.from({ length: 18 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  size: ["size-1", "size-1.5", "size-2"][i % 3],
  duration: 14 + ((i * 7) % 11),
  delay: (i * 13) % 20,
  drift: ((i % 5) - 2) * 0.75,
  opacity: 0.25 + ((i * 3) % 5) * 0.1,
}));

export function Snowfall() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {flakes.map((flake, i) => (
        <span
          key={i}
          className={cn("absolute top-0 animate-snowfall rounded-full bg-on-dark", flake.size)}
          style={
            {
              left: `${flake.left}%`,
              opacity: flake.opacity,
              animationDuration: `${flake.duration}s`,
              animationDelay: `-${flake.delay}s`,
              "--drift": `${flake.drift}rem`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
