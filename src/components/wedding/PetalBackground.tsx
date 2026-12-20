"use client";

import { useState } from "react";

type Petal = {
  id: number;
  left: number;
  size: number;
  duration: number;
  delay: number;
  drift: number;
  opacity: number;
  hue: number;
};

function createPetals(count: number): Petal[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    size: 10 + Math.random() * 18,
    duration: 9 + Math.random() * 12,
    delay: Math.random() * 12,
    drift: (Math.random() - 0.5) * 200,
    opacity: 0.3 + Math.random() * 0.4,
    // 0 = coral pink, 1 = sage green, 2 = gold
    hue: Math.random() > 0.66 ? 2 : Math.random() > 0.5 ? 1 : 0,
  }));
}

export default function PetalBackground({
  count = 18,
}: {
  count?: number;
}) {
  const [petals] = useState<Petal[]>(() => createPetals(count));

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 overflow-hidden"
      style={{ zIndex: 0 }}
    >
      {petals.map((p) => (
        <span
          key={p.id}
          className="petal"
          style={
            {
              left: `${p.left}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              opacity: p.opacity,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
              "--drift": `${p.drift}px`,
              background:
                p.hue === 0
                  ? "radial-gradient(circle at 30% 30%, rgba(255,143,163,0.95), rgba(255,107,129,0.5) 60%, transparent 70%)"
                  : p.hue === 1
                    ? "radial-gradient(circle at 30% 30%, rgba(184,200,174,0.9), rgba(122,138,112,0.4) 60%, transparent 70%)"
                    : "radial-gradient(circle at 30% 30%, rgba(232,196,107,0.9), rgba(212,175,55,0.4) 60%, transparent 70%)",
            } as React.CSSProperties
          }
        />
      ))}
      <style jsx>{`
        .petal {
          position: absolute;
          top: -40px;
          border-radius: 50% 0 50% 50%;
          transform: rotate(45deg);
          animation-name: fall;
          animation-timing-function: ease-in-out;
          animation-iteration-count: infinite;
          filter: blur(0.3px);
        }
        @keyframes fall {
          0% {
            transform: translate3d(0, -10vh, 0) rotate(0deg);
          }
          50% {
            transform: translate3d(var(--drift), 55vh, 0) rotate(180deg);
          }
          100% {
            transform: translate3d(0, 115vh, 0) rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
}
