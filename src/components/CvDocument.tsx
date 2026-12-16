import { asset } from '../utils/asset';
import React from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { CERTIFICATES, ISSUERS } from '../site/certificates';

// Documento A4 para el PDF del CV. Se renderiza con `/?cv=es|en|fr` y
// `scripts/build-cv.mjs` lo convierte en public/cv/*.pdf (enlaces clicables incluidos).
const L = {
  es: { profile: 'Perfil', exp: 'Experiencia', edu: 'Formación', proj: 'Proyectos', skills: 'Habilidades', code: 'Código', site: 'Sitio', cred: 'Credencial' },
  en: { profile: 'Profile', exp: 'Experience', edu: 'Education', proj: 'Projects', skills: 'Skills', code: 'Code', site: 'Site', cred: 'Credential' },
  fr: { profile: 'Profil', exp: 'Expérience', edu: 'Formation', proj: 'Projets', skills: 'Compétences', code: 'Code', site: 'Site', cred: 'Attestation' },
} as const;

const A: React.FC<{ href?: string; children: React.ReactNode }> = ({ href, children }) =>
  href ? (
    <a href={href} className="underline decoration-[#0e0e0e]/40 underline-offset-2">
      {children}
    </a>
  ) : (
    <>{children}</>
  );

const Title: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h2 className="font-display uppercase text-[19pt] leading-none border-b-[1.5px] border-[#0e0e0e] pb-1 mb-3 mt-6 break-after-avoid">
    {children}
  </h2>
);

const host = (u: string) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

export const CvDocument: React.FC = () => {
  const { data, language } = usePortfolio();
  const l = L[language as keyof typeof L] ?? L.es;
  const { profile, experiences, educations, skillCategories } = data;
  const projects = [...data.projects].sort((a, b) => Number(b.year) - Number(a.year));
  const links = profile.socialLinks.filter((s) => s.platform !== 'phone');
  const phone = profile.socialLinks.find((s) => s.platform === 'phone');

  return (
    <div
      id="cv-doc"
      className="bg-white text-[#0e0e0e] font-sans text-[9.3pt] leading-[1.4] mx-auto"
      style={{ width: '210mm', padding: '0 14mm', boxSizing: 'border-box' }}
    >
      <header className="flex items-center gap-5 rounded-[14px] bg-[#fdf3bf] p-5">
        <img src={asset('ainhoa.png')} alt="" className="w-[27mm] h-[31mm] object-cover rounded-[10px] border-[1.5px] border-[#0e0e0e]" />
        <div className="flex-1">
          <h1 className="font-display uppercase text-[34pt] leading-[0.9]">{profile.name}</h1>
          <p className="font-display uppercase text-[14pt] opacity-70 mt-1">{profile.role}</p>
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-0.5 text-[8.8pt]">
            <span>{profile.location}</span>
            {phone && <A href={phone.url}>{phone.username}</A>}
            {links.map((s) => (
              <A key={s.id} href={s.url}>
                {s.platform === 'email' ? s.username : s.username || host(s.url)}
              </A>
            ))}
          </p>
        </div>
      </header>

      <Title>{l.profile}</Title>
      <p>{profile.bioParagraphs.join(' ')}</p>

      <Title>{l.exp}</Title>
      {experiences.map((e) => (
        <div key={e.id} className="mb-3 break-inside-avoid">
          <div className="flex justify-between gap-3 items-baseline">
            <h3 className="font-semibold text-[10.5pt]">
              {e.role} · <A href={e.companyUrl && !/instagram\.com/.test(e.companyUrl) ? e.companyUrl : undefined}>{e.company}</A>
            </h3>
            <span className="text-[8.5pt] opacity-70 whitespace-nowrap">{e.period} | {e.location}</span>
          </div>
          <p className="mt-0.5">{e.description}</p>
          <ul className="list-disc pl-4 mt-1 space-y-0.5">
            {e.achievements.map((a, i) => <li key={i}>{a}</li>)}
          </ul>
          <p className="text-[8.5pt] opacity-70 mt-1">{e.technologies.join(' · ')}</p>
        </div>
      ))}

      <Title>{l.edu}</Title>
      {educations[0] && (
        <div className="mb-2 break-inside-avoid">
          <div className="flex justify-between gap-3 items-baseline">
            <h3 className="font-semibold text-[10.5pt]">{educations[0].degree} · {educations[0].institution}</h3>
            <span className="text-[8.5pt] opacity-70 whitespace-nowrap">{educations[0].period}</span>
          </div>
          {educations[0].honors && <p>{educations[0].honors}</p>}
        </div>
      )}
      <ul className="space-y-1">
        {CERTIFICATES.map((c) => (
          <li key={c.title} className="flex justify-between gap-3 break-inside-avoid">
            <span>
              <b className="font-semibold">{c.title}</b> · {c.issuerLabel ?? ISSUERS[c.issuer].name}
              {c.url && <> — <A href={c.url}>{l.cred}</A></>}
            </span>
            <span className="text-[8.5pt] opacity-70 whitespace-nowrap">{c.date}</span>
          </li>
        ))}
      </ul>

      <Title>{l.proj}</Title>
      {projects.map((p) => (
        <div key={p.id} className="mb-2.5 break-inside-avoid">
          <div className="flex justify-between gap-3 items-baseline">
            <h3 className="font-semibold text-[10.5pt]">{p.title.split(' — ')[0]}</h3>
            <span className="text-[8.5pt] opacity-70">{p.year}</span>
          </div>
          <p>{p.tagline}</p>
          <p className="text-[8.5pt] opacity-70">{p.tags.join(' · ')}</p>
          {(p.githubUrl || p.liveUrl) && (
            <p className="text-[8.5pt] flex flex-wrap gap-x-4">
              {p.githubUrl && <span>{l.code}: <A href={p.githubUrl}>{host(p.githubUrl)}</A></span>}
              {p.liveUrl && <span>{l.site}: <A href={p.liveUrl}>{host(p.liveUrl)}</A></span>}
            </p>
          )}
        </div>
      ))}

      <Title>{l.skills}</Title>
      <div className="space-y-1">
        {skillCategories.map((c) => (
          <p key={c.id} className="break-inside-avoid">
            <b className="font-semibold">{c.title}:</b> {c.skills.map((s) => s.name).join(', ')}
          </p>
        ))}
      </div>
    </div>
  );
};
