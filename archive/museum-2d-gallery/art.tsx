import React from 'react';

export const INK = '#1b1410';
export const PEACH = '#f0a98f';
export const CREAM = '#fbe9d6';
export const GOLD = '#c99a3b';
export const LAV = '#c9c6da';

const S = { stroke: INK, strokeWidth: 2.4, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

/* ---------- Estatua clásica (line art) ---------- */
export const Statue: React.FC<{ className?: string; pose?: 0 | 1 }> = ({ className, pose = 0 }) => (
  <svg viewBox="0 0 120 250" className={className} fill="none" aria-hidden>
    {/* plinto */}
    <rect x="22" y="214" width="76" height="26" fill="#fffaf2" {...S} />
    <path d="M14 240h92" {...S} />
    <path d="M30 222h60M30 230h60" {...S} strokeWidth={1.2} />
    {/* piernas + túnica */}
    <path d="M44 214 L46 140 Q60 128 74 140 L76 214" fill="#fffaf2" {...S} />
    <path d="M52 214 L53 150M60 214 L60 146M68 214 L67 150" {...S} strokeWidth={1.4} />
    {/* torso */}
    <path d="M42 142 Q38 108 48 96 Q60 90 72 96 Q82 108 78 142" fill="#fffaf2" {...S} />
    <path d="M50 108 Q60 118 70 108" {...S} strokeWidth={1.6} />
    {/* brazos */}
    {pose === 0 ? (
      <>
        <path d="M48 98 Q28 112 30 148" fill="none" {...S} />
        <path d="M72 98 Q96 90 98 62" fill="none" {...S} />
        <circle cx="98" cy="58" r="5" fill="#fffaf2" {...S} />
      </>
    ) : (
      <>
        <path d="M48 98 Q30 118 44 140" fill="none" {...S} />
        <path d="M72 98 Q92 118 78 140" fill="none" {...S} />
      </>
    )}
    {/* cabeza */}
    <path d="M56 92 L56 84M64 92 L64 84" {...S} />
    <circle cx="60" cy="70" r="15" fill="#fffaf2" {...S} />
    <path d="M46 68 Q50 52 62 54 Q74 54 74 68" {...S} />
    <path d="M52 72h3M65 72h3M60 74v4" {...S} strokeWidth={1.6} />
  </svg>
);

/* ---------- Busto sobre pedestal ---------- */
export const Bust: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 90 200" className={className} fill="none" aria-hidden>
    <rect x="18" y="130" width="54" height="66" fill="#fffaf2" {...S} />
    <path d="M12 196h66M14 130h62" {...S} />
    <path d="M26 138h38M26 188h38" {...S} strokeWidth={1.2} />
    <path d="M28 130 Q26 108 38 100 L52 100 Q64 108 62 130 Z" fill="#fffaf2" {...S} />
    <path d="M41 100 L41 92M49 100 L49 92" {...S} />
    <circle cx="45" cy="76" r="16" fill="#fffaf2" {...S} />
    <path d="M30 72 Q32 54 46 56 Q60 56 60 72" {...S} />
    <path d="M38 78h3M50 78h3M45 80v4M40 88q5 3 10 0" {...S} strokeWidth={1.5} />
  </svg>
);

/* ---------- Visitante diminuto (silueta de tinta) ---------- */
export const Visitor: React.FC<{
  className?: string;
  coat?: string;
  skirt?: boolean;
  scarf?: string;
  flip?: boolean;
  look?: boolean;
  style?: React.CSSProperties;
}> = ({ className, coat = INK, skirt, scarf, flip, look, style }) => (
  <svg viewBox="0 0 40 90" className={className} style={{ ...style, ...(flip ? { transform: 'scaleX(-1)' } : {}) }} aria-hidden>
    <circle cx="20" cy="10" r="7" fill={INK} />
    <path d={skirt ? 'M10 24 Q20 18 30 24 L36 58 L4 58 Z' : 'M9 24 Q20 17 31 24 L32 58 L8 58 Z'} fill={coat} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
    {scarf && <path d="M11 22 Q20 28 29 22 L29 27 Q20 33 11 27 Z" fill={scarf} stroke={INK} strokeWidth="1.2" />}
    {/* brazo señalando */}
    {look && <path d="M30 30 Q40 30 42 22" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />}
    <path d="M15 58 L14 86M25 58 L26 86" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
    <path d="M10 86h8M22 86h8" stroke={INK} strokeWidth="3" strokeLinecap="round" />
  </svg>
);

/* ---------- Planta en maceta ---------- */
export const Plant: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 100 150" className={className} fill="none" aria-hidden>
    <path d="M28 98 L72 98 L66 146 L34 146 Z" fill="#f6d9bd" {...S} />
    <path d="M30 108h40" {...S} strokeWidth={1.4} />
    <path d="M50 98 Q46 60 22 40 Q40 44 50 70 Q54 40 78 22 Q62 46 56 74 Q70 56 90 56 Q68 64 58 90" fill="#cfe3b0" {...S} />
    <path d="M50 98 Q40 74 14 74 Q36 72 48 90" fill="#cfe3b0" {...S} />
  </svg>
);

/* ---------- Banco ---------- */
export const Bench: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 220 60" className={className} fill="none" aria-hidden>
    <rect x="6" y="10" width="208" height="18" rx="4" fill="#fffaf2" {...S} />
    <path d="M20 28 L16 56M200 28 L204 56" {...S} strokeWidth={4} />
    <path d="M20 16h180" {...S} strokeWidth={1.2} />
  </svg>
);

/* ---------- Jarrón sobre pedestal ---------- */
export const Vase: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 90 220" className={className} fill="none" aria-hidden>
    <rect x="14" y="150" width="62" height="64" fill="#fffaf2" {...S} />
    <path d="M8 214h74M10 150h70" {...S} />
    <path d="M45 148 Q18 140 24 112 Q28 96 38 90 L36 78 L54 78 L52 90 Q62 96 66 112 Q72 140 45 148 Z" fill="#e7b58d" {...S} />
    <path d="M30 112 Q45 120 60 112M32 126 Q45 134 58 126" {...S} strokeWidth={1.4} />
    <path d="M34 78 Q45 70 56 78" {...S} />
  </svg>
);

/* ---------- Abanico dorado sobre arco (como en la referencia) ---------- */
export const Sunburst: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 160 84" className={className} fill="none" aria-hidden>
    <path d="M8 80 A72 72 0 0 1 152 80 Z" fill={GOLD} {...S} />
    {Array.from({ length: 9 }).map((_, i) => {
      const a = Math.PI + (i / 8) * Math.PI;
      return <path key={i} d={`M80 80 L${80 + Math.cos(a) * 70} ${80 + Math.sin(a) * 70}`} {...S} strokeWidth={1.4} />;
    })}
    <path d="M40 80 A40 40 0 0 1 120 80" {...S} strokeWidth={1.4} />
  </svg>
);

/* ---------- Escalera lateral ---------- */
export const Stairs: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 200 110" className={className} fill="none" aria-hidden>
    <path d="M4 106 H40 V86 H76 V66 H112 V46 H148 V26 H196" fill="#fffaf2" {...S} />
    <path d="M196 26 V106 H4" fill="#e48e72" fillOpacity="0.5" {...S} />
    <path d="M40 106V86M76 106V66M112 106V46M148 106V26" {...S} strokeWidth={1.4} />
  </svg>
);

/* ---------- Lámpara colgante (line art) ---------- */
export const Lamp: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 120 150" className={className} fill="none" aria-hidden>
    <path d="M60 0 V54" {...S} />
    <path d="M24 98 Q24 56 60 54 Q96 56 96 98 Z" fill="#fff3c9" {...S} />
    <path d="M32 98 Q36 70 60 66" {...S} strokeWidth={1.2} />
    <path d="M44 98 Q60 120 76 98" fill="#ffe9a0" {...S} />
  </svg>
);

/* ---------- Esquinas decorativas para marcos ---------- */
export const Nail: React.FC = () => (
  <svg viewBox="0 0 60 26" className="absolute left-1/2 -translate-x-1/2 -top-5 w-12 h-5 pointer-events-none" fill="none" aria-hidden>
    <path d="M30 4 L6 24M30 4 L54 24" stroke={INK} strokeWidth="1.6" />
    <circle cx="30" cy="4" r="3.2" fill={GOLD} stroke={INK} strokeWidth="1.6" />
  </svg>
);
