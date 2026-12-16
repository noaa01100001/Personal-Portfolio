import React, { useEffect } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { CERTIFICATES, ISSUERS } from '../site/certificates';
import { X, Printer, Download, Briefcase, GraduationCap, Mail } from 'lucide-react';

// Currículum con el mismo lenguaje visual del sitio (tarjetas pastel, Bebas Neue, píldoras).
export const ResumeModal: React.FC = () => {
  const { data, isResumeOpen, setIsResumeOpen, showToast, t } = usePortfolio();
  const { profile, experiences, educations, skillCategories } = data;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsResumeOpen(false);
    };
    if (isResumeOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', onKey);
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [isResumeOpen, setIsResumeOpen]);

  if (!isResumeOpen) return null;

  const close = () => setIsResumeOpen(false);
  // Las etiquetas traducidas traen "01 //" y "//" decorativos: se limpian aquí
  const clean = (x: string) => x.replace(/^\s*\d+\s*\/\/\s*/, "").replace(/\s*\/\/\s*$/, "");

  const handleDownloadJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(data, null, 2));
    const a = document.createElement('a');
    a.setAttribute('href', dataStr);
    a.setAttribute('download', `${profile.name.replace(/\s+/g, '_')}_Portfolio_Resume.json`);
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast(t.toasts.resumeDownloaded);
  };

  const SectionTitle: React.FC<{ n: string; icon?: React.ReactNode; children: React.ReactNode }> = ({ n, icon, children }) => (
    <h3 className="font-display uppercase text-4xl sm:text-5xl leading-none flex items-center gap-3 border-t border-[var(--ink)] pt-6">
      <span className="opacity-40">{n}</span>
      {icon}
      <span>{children}</span>
    </h3>
  );

  const pill = 'inline-flex items-center gap-2 rounded-full border border-[var(--ink)] px-4 py-2 text-[13px] font-medium hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors';

  return (
    <div
      id="resume-modal-overlay"
      className="fixed inset-0 z-[60] flex items-start sm:items-center justify-center p-3 sm:p-6 bg-[#0e0e0e]/60 backdrop-blur-sm overflow-y-auto soft-scroll"
      onClick={close}
    >
      <div
        id="resume-modal-content"
        className="relative w-full max-w-4xl bg-[var(--paper)] text-[var(--ink)] rounded-[28px] shadow-2xl my-4 sm:my-6 max-h-[94vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Barra de acciones */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-8 py-4 border-b border-[var(--ink-15)]">
          <span className="font-display uppercase text-2xl leading-none">CV</span>
          <div className="flex items-center gap-2">
            <button id="print-resume-btn" onClick={() => window.print()} className={pill}>
              <Printer size={14} /> PDF
            </button>
            <button id="download-resume-json-btn" onClick={handleDownloadJSON} className={pill}>
              <Download size={14} /> JSON
            </button>
            <button
              id="close-resume-btn"
              onClick={close}
              className="w-10 h-10 rounded-full border border-[var(--ink)] flex items-center justify-center hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors"
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Documento */}
        <div className="overflow-y-auto soft-scroll p-6 sm:p-10 space-y-10">
          {/* Cabecera */}
          <div className="rounded-[22px] bg-[var(--yellow)] p-6 sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <h1 className="font-display uppercase text-[clamp(2.8rem,7vw,5.5rem)] leading-[0.88]">{profile.name}</h1>
              <p className="text-[13px] opacity-70">{profile.location}</p>
            </div>
            <p className="font-display uppercase text-2xl sm:text-3xl mt-2 opacity-70">{profile.role}</p>
            <div className="flex flex-wrap items-center gap-2 mt-5 text-[13px]">
              <a href={`mailto:${profile.email}`} className="inline-flex items-center gap-2 rounded-full bg-[var(--ink-15)] px-3 py-1.5">
                <Mail size={13} /> {profile.email}
              </a>
              {profile.socialLinks
                .filter((s) => s.platform !== 'email')
                .map((s) => (
                  <span key={s.id} className="rounded-full bg-[var(--ink-15)] px-3 py-1.5">
                    {s.username}
                  </span>
                ))}
            </div>
          </div>

          {/* Resumen */}
          <div className="space-y-4">
            <SectionTitle n="01">{clean(t.about.sectionTag)}</SectionTitle>
            <p className="text-[15px] leading-relaxed">
              {profile.headline} {profile.bioParagraphs[0]}
            </p>
          </div>

          {/* Experiencia */}
          <div className="space-y-5">
            <SectionTitle n="02" icon={<Briefcase size={28} />}>
              {clean(t.experience.operationalEngagements)}
            </SectionTitle>
            {experiences.map((exp) => (
              <div key={exp.id} className="rounded-[22px] bg-[var(--peach)] p-6 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h4 className="font-display uppercase text-3xl leading-none">
                    {exp.role} <span className="opacity-60">· {exp.company}</span>
                  </h4>
                  <span className="text-[12px] opacity-75">
                    {exp.period} | {exp.location}
                  </span>
                </div>
                <p className="text-[14px] leading-relaxed">{exp.description}</p>
                <ul className="space-y-2 text-[14px] leading-snug">
                  {exp.achievements.map((ach, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="mt-[7px] w-1.5 h-1.5 rounded-full bg-[var(--ink)] shrink-0" />
                      <span>{ach}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {exp.technologies.map((tech) => (
                    <span key={tech} className="rounded-full border border-[var(--ink-60)] px-3 py-1 text-[12px]">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Formación */}
          <div className="space-y-5">
            <SectionTitle n="03" icon={<GraduationCap size={28} />}>
              {clean(t.experience.academicFoundation)}
            </SectionTitle>
            {/* Carrera + especializaciones (misma fuente que la sección Formación del sitio) */}
            {[
              ...(educations[0]
                ? [{ key: educations[0].id, title: educations[0].degree, org: educations[0].institution, when: educations[0].period, note: educations[0].honors }]
                : []),
              ...CERTIFICATES.map((c) => ({ key: c.title, title: c.title, org: c.issuerLabel ?? ISSUERS[c.issuer].name, when: c.date, note: undefined as string | undefined })),
            ].map((e) => (
              <div key={e.key} className="rounded-[22px] bg-[var(--blue)] p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h4 className="font-display uppercase text-2xl sm:text-3xl leading-none">
                    {e.title} <span className="opacity-60">· {e.org}</span>
                  </h4>
                  <span className="text-[12px] opacity-75">{e.when}</span>
                </div>
                {e.note && <p className="text-[13px] mt-2 opacity-80">{e.note}</p>}
              </div>
            ))}
          </div>

          {/* Habilidades */}
          <div className="space-y-5">
            <SectionTitle n="04">{clean(t.skills.sectionTag)}</SectionTitle>
            <div className="grid sm:grid-cols-2 gap-4">
              {skillCategories.map((cat) => (
                <div key={cat.id} className="rounded-[22px] bg-[var(--pink)] p-5 sm:p-6">
                  <h4 className="font-display uppercase text-2xl leading-none mb-3">{cat.title}</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {cat.skills.map((s) => (
                      <span key={s.name} className="rounded-full border border-[var(--ink-60)] px-3 py-1 text-[12px] bg-[var(--ink-15)]">
                        {s.name}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
