import React, { useEffect } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { X, ArrowUpRight, Zap } from 'lucide-react';

// Ficha de proyecto con el mismo lenguaje visual del sitio:
// tarjetas pastel redondeadas, títulos Bebas Neue y botones píldora.
export const ProjectModal: React.FC = () => {
  const { selectedProject, setSelectedProject, t } = usePortfolio();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    if (selectedProject) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', onKey);
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [selectedProject, setSelectedProject]);

  if (!selectedProject) return null;

  const p = selectedProject;
  const m = t.projectModal;
  // Fullstack → repositorio; landing/frontend → sitio en vivo
  const visitUrl = p.category === 'fullstack' ? p.githubUrl : p.liveUrl;
  const close = () => setSelectedProject(null);

  const List: React.FC<{ title: string; items: string[]; bg: string }> = ({ title, items, bg }) => (
    <div className="rounded-[22px] p-6 md:p-7" style={{ background: bg }}>
      <h4 className="font-display uppercase text-3xl leading-none mb-4">{title}</h4>
      <ul className="space-y-2.5 text-[14px] leading-snug">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-3">
            <span className="mt-[7px] w-1.5 h-1.5 rounded-full bg-[var(--ink)] shrink-0" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <div
      id="project-detail-modal-overlay"
      className="fixed inset-0 z-[60] flex items-start sm:items-center justify-center p-3 sm:p-6 bg-[#0e0e0e]/60 backdrop-blur-sm overflow-y-auto soft-scroll"
      onClick={close}
    >
      <div
        id="project-detail-modal-content"
        className="relative w-full max-w-5xl bg-[var(--paper)] text-[var(--ink)] rounded-[28px] shadow-2xl my-4 sm:my-8 max-h-[94vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          id="close-project-modal-btn"
          onClick={close}
          className="absolute top-4 right-4 z-20 w-11 h-11 rounded-full bg-[var(--paper)] border border-[var(--ink)] flex items-center justify-center hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors"
          aria-label={m.closeAria}
        >
          <X size={18} />
        </button>

        <div className="overflow-y-auto soft-scroll">
          {/* Portada */}
          <div className="relative h-[240px] sm:h-[340px] bg-[#222]">
            <img src={p.image} alt={p.title} className="absolute inset-0 w-full h-full object-cover" referrerPolicy="no-referrer" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/20" />
            <div className="absolute top-4 left-4 flex items-center gap-2 text-[11px] uppercase tracking-wider text-white">
              <span className="bg-white/25 backdrop-blur-md rounded-full px-3 py-1">{p.category}</span>
              <span className="bg-white/25 backdrop-blur-md rounded-full px-3 py-1">★ {p.year}</span>
            </div>
            {p.impactMetric && (
              <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:max-w-md bg-white/90 text-[#0e0e0e] backdrop-blur rounded-[18px] px-4 py-2.5 text-[12px] font-medium flex items-start gap-2 leading-snug">
                <Zap size={14} className="shrink-0 mt-px" />
                <span>{p.impactMetric}</span>
              </div>
            )}
          </div>

          <div className="p-6 sm:p-10 space-y-8">
            {/* Título + Visitar */}
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-3xl">
                <h2 className="font-display uppercase text-[clamp(2.6rem,6vw,5rem)] leading-[0.88]">{p.title.split(' — ')[0]}</h2>
                {p.title.includes(' — ') && <p className="font-display uppercase text-2xl sm:text-3xl mt-3 opacity-60">{p.title.split(' — ').slice(1).join(' — ')}</p>}
                <p className="text-[15px] sm:text-base leading-relaxed mt-4 opacity-80">{p.tagline}</p>
              </div>
              {visitUrl && (
                <a
                  id="modal-visit-link"
                  href={visitUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 rounded-full bg-[var(--btn)] text-[var(--btn-text)] px-8 py-4 text-[15px] font-medium transition-transform hover:-translate-y-0.5"
                >
                  {m.visit} <ArrowUpRight size={18} />
                </a>
              )}
            </div>

            {/* Descripción */}
            <div className="grid md:grid-cols-[minmax(160px,240px)_1fr] gap-4 md:gap-10 border-t border-[var(--ink)] pt-6">
              <h3 className="font-display uppercase text-3xl leading-none">{m.archOverview.replace(/\s*\/\/\s*$/, '')}</h3>
              <p className="text-[15px] leading-relaxed">{p.longDescription || p.description}</p>
            </div>

            {/* Arquitectura y funciones */}
            <div className="grid md:grid-cols-2 gap-4">
              <List title={m.archHighlights} items={p.architectureHighlights} bg="var(--yellow)" />
              <List title={m.capabilitySpec} items={p.keyFeatures} bg="var(--pink)" />
            </div>

            {/* Desafío */}
            {p.challengesSolved && (
              <div className="rounded-[22px] p-6 md:p-7 bg-[var(--blue)]">
                <h4 className="font-display uppercase text-3xl leading-none mb-3">{m.engineeringChallenge}</h4>
                <p className="text-[14px] leading-relaxed">{p.challengesSolved}</p>
              </div>
            )}

            {/* Stack */}
            <div className="border-t border-[var(--ink)] pt-6">
              <h3 className="font-display uppercase text-3xl leading-none mb-4">{m.stackComponents}</h3>
              <div className="flex flex-wrap gap-2">
                {p.tags.map((tag) => (
                  <span key={tag} className="border border-[var(--ink-70)] rounded-full px-4 py-1.5 text-[13px]">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
