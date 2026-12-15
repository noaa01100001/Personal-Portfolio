import React from 'react';
import { ProjectItem, Language } from '../types';
import { nav, scrollTo, frameDistance } from './nav';

const LANGS: Language[] = ['es', 'en', 'fr'];

interface Props {
  name: string;
  role: string;
  projects: ProjectItem[];
  active: number;
  progress: number;
  language: Language;
  setLanguage: (l: Language) => void;
  onInfo: () => void;
  onResume: () => void;
  onOpen: (p: ProjectItem) => void;
  email: string;
}

export const GalleryOverlay: React.FC<Props> = ({
  name, role, projects, active, progress, language, setLanguage, onInfo, onResume, onOpen, email,
}) => {
  const current = active >= 0 && active < projects.length ? projects[active] : null;
  const atStart = progress < 0.04;
  const atEnd = active >= projects.length || progress > 0.985;
  const short = (t: string) => t.split(' — ')[0];

  return (
    <div className="fixed inset-0 z-10 pointer-events-none text-[#FAFAFA] select-none">
      {/* Cabecera */}
      <header className="absolute top-0 inset-x-0 flex items-start justify-between p-5 md:p-8 pointer-events-auto mix-blend-difference">
        <button onClick={() => scrollTo(0)} className="text-left leading-tight">
          <div className="font-display text-sm md:text-base tracking-[0.2em] uppercase">{name}</div>
          <div className="font-mono text-[10px] opacity-60 mt-1">{role}</div>
        </button>
        <nav className="flex items-center gap-5 font-mono text-[11px] uppercase tracking-widest">
          <button onClick={onInfo} className="hover:opacity-60 transition-opacity">Info</button>
          <button onClick={onResume} className="hover:opacity-60 transition-opacity">CV</button>
          <span className="opacity-30">|</span>
          {LANGS.map((l) => (
            <button
              key={l}
              onClick={() => setLanguage(l)}
              className={language === l ? 'underline underline-offset-4' : 'opacity-50 hover:opacity-100'}
            >
              {l}
            </button>
          ))}
        </nav>
      </header>

      {/* Intro */}
      <div
        className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 transition-all duration-700"
        style={{ opacity: atStart ? 1 : 0, transform: atStart ? 'none' : 'translateY(-30px)' }}
      >
        <p className="font-mono text-[11px] tracking-[0.4em] uppercase opacity-60 mb-6">Galería · {projects.length} obras</p>
        <h1 className="font-display text-5xl md:text-8xl font-semibold leading-[0.95] tracking-tight">
          {name.split(' ').slice(0, 2).join(' ')}
        </h1>
        <p className="font-serif italic text-xl md:text-3xl opacity-80 mt-6 max-w-2xl">{role}</p>
        <div className="mt-14 flex flex-col items-center gap-3 font-mono text-[10px] tracking-[0.3em] uppercase opacity-60">
          <span>Scroll para entrar</span>
          <span className="block w-px h-12 bg-white/60 animate-pulse" />
        </div>
      </div>

      {/* Leyenda del cuadro actual */}
      {current && !atStart && (
        <div className="absolute left-5 md:left-8 bottom-8 max-w-sm" key={current.id}>
          <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-[#e0476b]">
            {String(active + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')} · {current.year}
          </p>
          <h2 className="font-display text-2xl md:text-4xl mt-2 leading-tight">{short(current.title)}</h2>
          <p className="font-serif italic opacity-70 mt-2 text-sm md:text-base line-clamp-2">{current.tagline}</p>
          <button
            onClick={() => onOpen(current)}
            className="pointer-events-auto mt-4 font-mono text-[11px] uppercase tracking-widest border-b border-white/60 pb-0.5 hover:text-[#e0476b] hover:border-[#e0476b] transition-colors"
          >
            Ver proyecto →
          </button>
        </div>
      )}

      {/* Fin */}
      <div
        className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 transition-opacity duration-700"
        style={{ opacity: atEnd ? 1 : 0 }}
      >
        <p className="font-mono text-[11px] tracking-[0.4em] uppercase opacity-60 mb-4">Fin del recorrido</p>
        <a
          href={`mailto:${email}`}
          className={`font-display text-3xl md:text-6xl hover:text-[#e0476b] transition-colors ${atEnd ? 'pointer-events-auto' : ''}`}
        >
          {email}
        </a>
        <button
          onClick={() => scrollTo(0)}
          className={`mt-8 font-mono text-[11px] uppercase tracking-widest border-b border-white/60 ${atEnd ? 'pointer-events-auto' : ''}`}
        >
          ↑ Volver al inicio
        </button>
      </div>

      {/* Índice lateral */}
      <ul className="absolute right-5 md:right-8 top-1/2 -translate-y-1/2 flex flex-col gap-3 pointer-events-auto">
        {projects.map((p, i) => (
          <li key={p.id}>
            <button
              onClick={() => scrollTo(frameDistance(i))}
              aria-label={short(p.title)}
              className="group flex items-center justify-end gap-3"
            >
              <span className="font-mono text-[10px] uppercase tracking-widest opacity-0 group-hover:opacity-80 transition-opacity max-w-[10rem] truncate">
                {short(p.title)}
              </span>
              <span className={`block h-px transition-all ${i === active ? 'w-8 bg-[#e0476b]' : 'w-4 bg-white/40 group-hover:w-6'}`} />
            </button>
          </li>
        ))}
      </ul>

      {/* Barra de progreso */}
      <div className="absolute bottom-0 inset-x-0 h-[2px] bg-white/10">
        <div className="h-full bg-[#c2284d]" style={{ width: `${progress * 100}%` }} />
      </div>
    </div>
  );
};

export { nav };
