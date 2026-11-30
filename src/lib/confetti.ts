/**
 * A burst of paper confetti for the two big moments: names drawn, and opening
 * your match. Colours come from the theme tokens. Nothing happens for anyone
 * who prefers reduced motion. Call it only in answer to something the person did.
 */
const colours = ["var(--primary)", "var(--gold)", "var(--ring)", "var(--kraft)", "var(--stage-glow)"];

export function burstConfetti(origin?: { x: number; y: number }) {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const x = origin?.x ?? window.innerWidth / 2;
  const y = origin?.y ?? window.innerHeight / 3;
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  Object.assign(layer.style, { position: "fixed", inset: "0", pointerEvents: "none", zIndex: "100", overflow: "hidden" });
  document.body.appendChild(layer);

  for (let i = 0; i < 70; i++) {
    const piece = document.createElement("span");
    const width = 6 + Math.random() * 6;
    Object.assign(piece.style, {
      position: "absolute",
      left: `${x}px`,
      top: `${y}px`,
      width: `${width}px`,
      height: `${width * (Math.random() < 0.5 ? 0.45 : 1.4)}px`,
      background: colours[i % colours.length],
      borderRadius: i % 4 === 0 ? "9999px" : "2px",
    });
    layer.appendChild(piece);

    const angle = -Math.PI * (0.1 + Math.random() * 0.8);
    const speed = 220 + Math.random() * 320;
    const dx = Math.cos(angle) * speed;
    const dy = Math.sin(angle) * speed;
    const spin = (Math.random() - 0.5) * 900;
    piece.animate(
      [
        { transform: "translate(-50%, -50%) rotate(0deg)", opacity: 1 },
        { transform: `translate(${dx}px, ${dy}px) rotate(${spin / 2}deg)`, opacity: 1, offset: 0.35 },
        { transform: `translate(${dx * 1.4}px, ${dy + 520}px) rotate(${spin}deg)`, opacity: 0 },
      ],
      { duration: 1500 + Math.random() * 900, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)", fill: "forwards" },
    );
  }

  window.setTimeout(() => layer.remove(), 2600);
}
