import React from 'react';
import { Language } from '../types';
import { GalleryStrings } from './strings';
import { goPlan, goRoom } from './nav';

const LANGS: Language[] = ['es', 'en', 'fr'];
const ROMAN = ['I', 'II', 'III', 'IV'];
const CINZEL = { fontFamily: 'Cinzel, serif' } as const;

interface Props {
  name: string;
  role: string;
  view: number;
  strings: GalleryStrings;
  language: Language;
  setLanguage: (l: Language) => void;
  onResume: () => void;
}

export const GalleryOverlay: React.FC<Props> = ({ name, role, view, strings, language, setLanguage, onResume }) => {
  const room = view >= 0 ? strings.rooms[view] : null;
  const prev = view > 0 ? view - 1 : null;
  const next = view >= 0 && view < 3 ? view + 1 : null;

  return (
    <div className="fixed inset-0 z-10 pointer-events-none text-[#f3e7cc] select-none" style={{ fontFamily: '"Cormorant Garamond", serif' }}>
      {/* Cabecera */}
      <header className="absolute top-0 inset-x-0 flex items-start justify-between p-5 md:p-7 pointer-events-auto bg-gradient-to-b from-black/60 to-transparent">
        <button onClick={() => goRoom(0)} className="text-left leading-tight">
          <div className="text-sm md:text-lg tracking-[0.25em] uppercase" style={CINZEL}>{name}</div>
          <div className="text-[14px] opacity-70 italic mt-0.5">{role}</div>
        </button>
        <nav className="flex items-center gap-4 text-[12px] uppercase tracking-[0.2em]" style={CINZEL}>
          <button onClick={onResume} className="hover:text-[#e0b657] transition-colors">{strings.cv}</button>
          <span className="opacity-30">|</span>
          {LANGS.map((l) => (
            <button key={l} onClick={() => setLanguage(l)} className={language === l ? 'text-[#e0b657] underline underline-offset-4' : 'opacity-60 hover:opacity-100'}>
              {l}
            </button>
          ))}
        </nav>
      </header>

      {/* Tarjeta de sala */}
      <div className="absolute left-5 md:left-7 bottom-24 md:bottom-7 max-w-sm bg-[#2a0710]/90 border border-[#c9a24a]/60 p-4 md:p-5 shadow-2xl backdrop-blur-sm pointer-events-auto">
        <p className="text-[11px] tracking-[0.35em] uppercase text-[#e0b657]" style={CINZEL}>
          {room ? room.name : strings.plan}
        </p>
        <p className="text-lg md:text-xl italic mt-2 leading-snug">
          {room ? room.desc : strings.rooms.map((r) => r.short).join(' · ')}
        </p>
        <p className="text-[14px] opacity-60 mt-3 leading-snug">{room ? strings.roomHint : strings.planHint}</p>
        <div className="flex items-center gap-4 mt-3 text-[11px] uppercase tracking-[0.2em]" style={CINZEL}>
          {prev !== null && <button onClick={() => goRoom(prev)} className="hover:text-[#e0b657]">← {strings.prev}</button>}
          {next !== null && <button onClick={() => goRoom(next)} className="hover:text-[#e0b657]">{strings.next} →</button>}
          {view < 0 && <button onClick={() => goRoom(0)} className="hover:text-[#e0b657]">{strings.rooms[0].short} →</button>}
        </div>
      </div>

      {/* Minimapa (plano 2x2) */}
      <div className="absolute right-5 md:right-7 bottom-24 md:bottom-7 pointer-events-auto">
        <div className="grid grid-cols-2 gap-1 p-1.5 bg-[#2a0710]/90 border border-[#c9a24a]/60 shadow-2xl">
          {[0, 1, 3, 2].map((i) => (
            <button
              key={i}
              onClick={() => goRoom(i)}
              title={strings.rooms[i].name}
              className={`w-14 h-14 md:w-16 md:h-16 flex items-center justify-center text-lg border transition-colors ${
                view === i ? 'bg-[#c9a24a] text-[#2a0710] border-[#c9a24a]' : 'border-[#c9a24a]/40 hover:bg-[#c9a24a]/20'
              }`}
              style={CINZEL}
            >
              {ROMAN[i]}
            </button>
          ))}
        </div>
        <button
          onClick={goPlan}
          className={`mt-1 w-full py-1.5 text-[11px] uppercase tracking-[0.25em] border border-[#c9a24a]/60 shadow-2xl ${
            view < 0 ? 'bg-[#c9a24a] text-[#2a0710]' : 'bg-[#2a0710]/90 hover:bg-[#c9a24a]/20'
          }`}
          style={CINZEL}
        >
          {strings.plan}
        </button>
      </div>
    </div>
  );
};
