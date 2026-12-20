"use client";

// Hand-drawn SVG florals matching the invitation card aesthetic:
// - Coral pink / salmon 5-petal flowers
// - Sage-green elongated leaves
// - Cotton-bloom style white puffs
// - Thin gold arc accents

type FlowerProps = {
  className?: string;
  style?: React.CSSProperties;
};

// A single stylized 5-petal coral flower with a golden center
export function CoralFlower({
  className,
  style,
  size = 60,
  hue = 0,
}: FlowerProps & { size?: number; hue?: number }) {
  // hue 0 = coral pink, hue 1 = softer pink, hue 2 = peach
  const colors = [
    { petal: "#FF6B81", petalDeep: "#E8526A", center: "#D4AF37" },
    { petal: "#FF8FA3", petalDeep: "#F47389", center: "#D4AF37" },
    { petal: "#FFB088", petalDeep: "#F4926A", center: "#B8897B" },
  ];
  const c = colors[hue % colors.length];
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      style={style}
      aria-hidden
    >
      <g>
        {[0, 72, 144, 216, 288].map((angle, i) => (
          <ellipse
            key={i}
            cx="50"
            cy="28"
            rx="16"
            ry="22"
            fill={c.petal}
            stroke={c.petalDeep}
            strokeWidth="1"
            opacity="0.92"
            transform={`rotate(${angle} 50 50)`}
          />
        ))}
        <circle cx="50" cy="50" r="9" fill={c.center} />
        <circle cx="50" cy="50" r="9" fill="none" stroke="#A8862B" strokeWidth="0.8" />
        {/* Stamen dots */}
        {[0, 60, 120, 180, 240, 300].map((a, i) => (
          <circle
            key={i}
            cx={50 + 5 * Math.cos((a * Math.PI) / 180)}
            cy={50 + 5 * Math.sin((a * Math.PI) / 180)}
            r="1.2"
            fill="#7A6420"
          />
        ))}
      </g>
    </svg>
  );
}

// Sage-green elongated leaf
export function SageLeaf({
  className,
  style,
  size = 50,
}: FlowerProps & { size?: number }) {
  return (
    <svg
      viewBox="0 0 50 80"
      width={size}
      height={size * 1.6}
      className={className}
      style={style}
      aria-hidden
    >
      <path
        d="M25 5 Q 5 30 25 75 Q 45 30 25 5 Z"
        fill="#A8B89E"
        stroke="#7A8A70"
        strokeWidth="0.8"
      />
      <path
        d="M25 8 L 25 72"
        stroke="#7A8A70"
        strokeWidth="0.6"
        fill="none"
      />
      {/* Side veins */}
      {[20, 35, 50, 60].map((y, i) => (
        <path
          key={i}
          d={`M25 ${y} Q ${15 - i} ${y + 4} 12 ${y + 8} M25 ${y} Q ${35 + i} ${y + 4} 38 ${y + 8}`}
          stroke="#8A9A80"
          strokeWidth="0.5"
          fill="none"
        />
      ))}
    </svg>
  );
}

// Small white cotton-bloom puff (used in the upper wreath)
export function CottonBloom({
  className,
  style,
  size = 30,
}: FlowerProps & { size?: number }) {
  return (
    <svg
      viewBox="0 0 60 60"
      width={size}
      height={size}
      className={className}
      style={style}
      aria-hidden
    >
      {[
        [22, 22],
        [38, 22],
        [30, 14],
        [22, 38],
        [38, 38],
        [30, 46],
      ].map(([cx, cy], i) => (
        <circle
          key={i}
          cx={cx}
          cy={cy}
          r="9"
          fill="#FFFFFF"
          stroke="#E8E4D8"
          strokeWidth="0.6"
        />
      ))}
      <circle cx="30" cy="30" r="3" fill="#D4AF37" opacity="0.5" />
    </svg>
  );
}

// A pre-composed floral spray — used as a corner/border decoration.
// Mimics the right-edge + bottom-edge coral floral sprays on the card.
export function FloralSpray({
  className,
  style,
  flip = false,
}: FlowerProps & { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 200 200"
      width="200"
      height="200"
      className={className}
      style={{
        transform: flip ? "scaleX(-1)" : undefined,
        ...style,
      }}
      aria-hidden
    >
      {/* Main stem */}
      <path
        d="M180 20 Q 140 60 120 100 Q 100 140 80 180"
        stroke="#7A8A70"
        strokeWidth="2"
        fill="none"
      />
      {/* Branches */}
      <path
        d="M150 50 Q 130 60 110 55"
        stroke="#7A8A70"
        strokeWidth="1.2"
        fill="none"
      />
      <path
        d="M130 90 Q 110 95 95 88"
        stroke="#7A8A70"
        strokeWidth="1.2"
        fill="none"
      />
      <path
        d="M110 130 Q 90 135 75 128"
        stroke="#7A8A70"
        strokeWidth="1.2"
        fill="none"
      />

      {/* Leaves */}
      <g>
        <ellipse cx="135" cy="48" rx="14" ry="6" fill="#A8B89E" transform="rotate(-30 135 48)" />
        <ellipse cx="118" cy="58" rx="12" ry="5" fill="#A8B89E" transform="rotate(-20 118 58)" />
        <ellipse cx="115" cy="84" rx="14" ry="6" fill="#A8B89E" transform="rotate(-25 115 84)" />
        <ellipse cx="100" cy="92" rx="11" ry="5" fill="#A8B89E" transform="rotate(-15 100 92)" />
        <ellipse cx="95" cy="124" rx="14" ry="6" fill="#A8B89E" transform="rotate(-20 95 124)" />
        <ellipse cx="80" cy="132" rx="11" ry="5" fill="#A8B89E" transform="rotate(-15 80 132)" />
      </g>

      {/* Coral flowers — gradient sizes */}
      <g>
        {/* Big flower top */}
        <g transform="translate(150 35)">
          {[0, 72, 144, 216, 288].map((a, i) => (
            <ellipse
              key={i}
              cx="0"
              cy="-18"
              rx="13"
              ry="18"
              fill="#FF6B81"
              stroke="#E8526A"
              strokeWidth="0.8"
              opacity="0.95"
              transform={`rotate(${a})`}
            />
          ))}
          <circle r="7" fill="#D4AF37" />
        </g>
        {/* Medium flower */}
        <g transform="translate(125 95)">
          {[0, 72, 144, 216, 288].map((a, i) => (
            <ellipse
              key={i}
              cx="0"
              cy="-14"
              rx="10"
              ry="14"
              fill="#FF8FA3"
              stroke="#F47389"
              strokeWidth="0.7"
              opacity="0.95"
              transform={`rotate(${a})`}
            />
          ))}
          <circle r="5" fill="#D4AF37" />
        </g>
        {/* Small flower */}
        <g transform="translate(105 145)">
          {[0, 72, 144, 216, 288].map((a, i) => (
            <ellipse
              key={i}
              cx="0"
              cy="-10"
              rx="7"
              ry="10"
              fill="#FF6B81"
              stroke="#E8526A"
              strokeWidth="0.6"
              opacity="0.95"
              transform={`rotate(${a})`}
            />
          ))}
          <circle r="3.5" fill="#D4AF37" />
        </g>
        {/* Peach bud */}
        <g transform="translate(85 170)">
          <ellipse cx="0" cy="0" rx="6" ry="9" fill="#FFB088" stroke="#F4926A" strokeWidth="0.6" />
        </g>
      </g>
    </svg>
  );
}

// A partial floral wreath / garland arching over the couple's names
export function WreathArch({
  className,
  style,
}: FlowerProps) {
  return (
    <svg
      viewBox="0 0 400 200"
      width="400"
      height="200"
      className={className}
      style={style}
      aria-hidden
    >
      {/* Thin gold arc */}
      <path
        d="M 50 180 Q 200 20 350 180"
        stroke="#D4AF37"
        strokeWidth="1.5"
        fill="none"
        opacity="0.7"
      />
      {/* Inner sage arc */}
      <path
        d="M 60 180 Q 200 40 340 180"
        stroke="#A8B89E"
        strokeWidth="1"
        fill="none"
        opacity="0.5"
      />

      {/* Leaves along the arc (left side) */}
      {[
        { x: 70, y: 165, rot: -60 },
        { x: 85, y: 130, rot: -45 },
        { x: 110, y: 100, rot: -25 },
        { x: 145, y: 75, rot: -10 },
        { x: 180, y: 60, rot: 0 },
        { x: 220, y: 60, rot: 0 },
        { x: 255, y: 75, rot: 10 },
        { x: 290, y: 100, rot: 25 },
        { x: 315, y: 130, rot: 45 },
        { x: 330, y: 165, rot: 60 },
      ].map((l, i) => (
        <g key={i} transform={`translate(${l.x} ${l.y}) rotate(${l.rot})`}>
          <ellipse
            cx="0"
            cy="0"
            rx="14"
            ry="6"
            fill="#A8B89E"
            stroke="#7A8A70"
            strokeWidth="0.5"
          />
          <ellipse
            cx="0"
            cy="0"
            rx="10"
            ry="4"
            fill="#B8C8AE"
            opacity="0.6"
          />
        </g>
      ))}

      {/* Cotton blooms scattered */}
      {[
        { x: 100, y: 115 },
        { x: 200, y: 50 },
        { x: 300, y: 115 },
      ].map((b, i) => (
        <g key={`cotton-${i}`} transform={`translate(${b.x} ${b.y})`}>
          <circle r="6" fill="#FFFFFF" stroke="#E8E4D8" strokeWidth="0.5" />
          <circle r="4" fill="#FFFFFF" />
          <circle r="1.5" fill="#D4AF37" opacity="0.6" />
        </g>
      ))}

      {/* Coral flowers at the apex and sides */}
      <g transform="translate(200 55)">
        {[0, 72, 144, 216, 288].map((a, i) => (
          <ellipse
            key={i}
            cx="0"
            cy="-12"
            rx="9"
            ry="12"
            fill="#FF6B81"
            stroke="#E8526A"
            strokeWidth="0.6"
            opacity="0.95"
            transform={`rotate(${a})`}
          />
        ))}
        <circle r="4" fill="#D4AF37" />
      </g>
      <g transform="translate(85 130)">
        {[0, 72, 144, 216, 288].map((a, i) => (
          <ellipse
            key={i}
            cx="0"
            cy="-8"
            rx="6"
            ry="9"
            fill="#FF8FA3"
            stroke="#F47389"
            strokeWidth="0.5"
            opacity="0.95"
            transform={`rotate(${a})`}
          />
        ))}
        <circle r="3" fill="#D4AF37" />
      </g>
      <g transform="translate(315 130)">
        {[0, 72, 144, 216, 288].map((a, i) => (
          <ellipse
            key={i}
            cx="0"
            cy="-8"
            rx="6"
            ry="9"
            fill="#FF8FA3"
            stroke="#F47389"
            strokeWidth="0.5"
            opacity="0.95"
            transform={`rotate(${a})`}
          />
        ))}
        <circle r="3" fill="#D4AF37" />
      </g>
    </svg>
  );
}

// A traditional Sri Lankan couple silhouette — line-art style,
// monochrome to match the card's illustration aesthetic.
export function CoupleIllustration({
  className,
  style,
}: FlowerProps) {
  return (
    <svg
      viewBox="0 0 240 320"
      width="240"
      height="320"
      className={className}
      style={style}
      aria-hidden
    >
      <g
        fill="none"
        stroke="#2D4A3E"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Groom (left) — traditional Nilame attire with headgear */}
        {/* Head */}
        <circle cx="80" cy="60" r="18" />
        {/* Mudukku headgear */}
        <path d="M 60 50 Q 80 25 100 50 L 105 35 Q 80 18 55 35 Z" />
        <path d="M 70 35 L 70 28 M 90 35 L 90 28" />
        <circle cx="80" cy="30" r="3" fill="#D4AF37" stroke="#D4AF37" />
        {/* Face details */}
        <circle cx="74" cy="60" r="1.2" fill="#2D4A3E" />
        <circle cx="86" cy="60" r="1.2" fill="#2D4A3E" />
        <path d="M 75 68 Q 80 71 85 68" />
        {/* Body — Nilame jacket */}
        <path d="M 55 85 Q 50 110 50 150 L 50 220 Q 60 225 80 225 L 100 225 Q 110 225 110 220 L 110 150 Q 110 110 105 85 Z" />
        {/* Ornate chest panel */}
        <path d="M 70 90 L 70 180 L 90 180 L 90 90 Z" stroke="#D4AF37" />
        <line x1="80" y1="95" x2="80" y2="175" stroke="#D4AF37" strokeWidth="0.8" />
        {[100, 115, 130, 145, 160].map((y, i) => (
          <line key={i} x1="72" y1={y} x2="88" y2={y} stroke="#D4AF37" strokeWidth="0.6" />
        ))}
        {/* Sash */}
        <path d="M 55 130 Q 80 145 105 130" stroke="#C48B7A" strokeWidth="2" fill="none" />
        {/* Dagger */}
        <path d="M 95 145 L 100 175 L 102 175 L 97 145 Z" fill="#2D4A3E" />
        <circle cx="98" cy="142" r="2.5" fill="#D4AF37" stroke="#D4AF37" />
        {/* Arms */}
        <path d="M 55 95 Q 40 130 50 170" />
        <path d="M 105 95 Q 120 130 115 165" />

        {/* Bride (right) — Kandyan saree */}
        {/* Head */}
        <circle cx="160" cy="60" r="18" />
        {/* Hair / hair accessory */}
        <path d="M 144 55 Q 140 35 160 32 Q 180 35 176 55" />
        <circle cx="160" cy="34" r="2.5" fill="#D4AF37" stroke="#D4AF37" />
        {/* Jasmine flower in hair */}
        <g transform="translate(150 40)">
          {[0, 72, 144, 216, 288].map((a, i) => (
            <ellipse
              key={i}
              cx="0"
              cy="-3"
              rx="1.8"
              ry="2.5"
              fill="#FFFFFF"
              stroke="#2D4A3E"
              strokeWidth="0.4"
              transform={`rotate(${a})`}
            />
          ))}
          <circle r="1" fill="#D4AF37" stroke="#D4AF37" />
        </g>
        {/* Face */}
        <circle cx="154" cy="60" r="1.2" fill="#2D4A3E" />
        <circle cx="166" cy="60" r="1.2" fill="#2D4A3E" />
        <path d="M 155 68 Q 160 71 165 68" />
        {/* Necklace */}
        <path d="M 148 80 Q 160 90 172 80" stroke="#D4AF37" strokeWidth="1.2" />
        <circle cx="160" cy="88" r="2" fill="#D4AF37" stroke="#D4AF37" />
        {/* Saree blouse */}
        <path d="M 140 80 Q 135 110 135 150 L 135 225 Q 145 230 160 230 L 175 230 Q 185 230 185 225 L 185 150 Q 185 110 180 80 Z" />
        {/* Saree drape */}
        <path d="M 140 100 Q 125 140 130 200 Q 135 220 140 225" />
        <path d="M 180 100 Q 195 140 190 200 Q 185 220 180 225" />
        {/* Decorative patterns on saree */}
        {[120, 140, 160, 180, 200].map((y, i) => (
          <g key={i}>
            <circle cx="150" cy={y} r="1.5" stroke="#C48B7A" />
            <circle cx="160" cy={y} r="1.5" stroke="#C48B7A" />
            <circle cx="170" cy={y} r="1.5" stroke="#C48B7A" />
          </g>
        ))}
        {/* Bouquet */}
        <g transform="translate(190 180)">
          <circle r="3" fill="#FF6B81" stroke="#E8526A" strokeWidth="0.6" />
          <circle cx="-4" cy="-2" r="2.5" fill="#FF8FA3" stroke="#F47389" strokeWidth="0.5" />
          <circle cx="4" cy="-2" r="2.5" fill="#FFFFFF" stroke="#2D4A3E" strokeWidth="0.5" />
          <circle cx="0" cy="-5" r="2" fill="#FF6B81" stroke="#E8526A" strokeWidth="0.5" />
        </g>
        {/* Arm holding bouquet */}
        <path d="M 180 120 Q 195 150 190 180" />

        {/* Ground / decorative base line */}
        <line x1="30" y1="270" x2="210" y2="270" stroke="#D4AF37" strokeWidth="1" opacity="0.5" />
        <path d="M 30 275 Q 120 285 210 275" stroke="#A8B89E" strokeWidth="0.8" fill="none" />
      </g>
    </svg>
  );
}
