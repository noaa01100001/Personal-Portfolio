import { asset } from '../utils/asset';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight, ArrowUpRight, ArrowLeft, Menu, Moon, Sun, ChevronDown, Cpu, ShieldCheck, Sparkles, Users, Mail, Phone, Github, Linkedin, MapPin,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { SS } from './strings';
import { ProjectItem } from '../types';
import { CERTIFICATES, ISSUERS } from './certificates';

interface InfoCard { title: string; meta: string; body: string; icon: string; issuer?: string; pdf?: string; image?: string; fill?: boolean }

const C = {
  blue: 'var(--blue)',
  yellow: 'var(--yellow)',
  peach: 'var(--peach)',
  pink: 'var(--pink)',
  ink: 'var(--ink)',
  gold: '#fcd116',
};

const HERO_IMG = 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=2000&q=80';
const ICONS: Record<string, React.ReactNode> = {
  ShieldCheck: <ShieldCheck size={56} strokeWidth={1.2} />,
  Sparkles: <Sparkles size={56} strokeWidth={1.2} />,
  Cpu: <Cpu size={56} strokeWidth={1.2} />,
  Users: <Users size={56} strokeWidth={1.2} />,
};
const TILE = ['#fcbf9b', '#cfe3f5', '#fdd7e4', '#d9efc4', '#e3d9fb', '#fde3a7'];

/* ---------- piezas reutilizables ---------- */
const Reveal: React.FC<{ children: React.ReactNode; className?: string; delay?: number }> = ({ children, className = '', delay = 0 }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y: 36 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '0px 0px -10% 0px' }}
    transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
  >
    {children}
  </motion.div>
);

const Pill: React.FC<{ children: React.ReactNode; onClick?: () => void; href?: string; light?: boolean; className?: string }> = ({
  children, onClick, href, light, className = '',
}) => {
  const cls = `inline-flex items-center gap-3 rounded-full px-7 py-4 text-[15px] font-medium transition-transform hover:-translate-y-0.5 ${
    light ? 'bg-white text-[#0e0e0e]' : 'bg-[var(--btn)] text-[var(--btn-text)]'
  } ${className}`;
  return href ? (
    <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className={cls}>
      {children}
    </a>
  ) : (
    <button onClick={onClick} className={cls}>
      {children}
    </button>
  );
};

const Title: React.FC<{ lines: string[]; className?: string; color?: string; side?: boolean }> = ({ lines, className = '', color, side }) => (
  <h2 className={`font-display uppercase leading-[0.86] tracking-[-0.005em] ${side ? 'text-[clamp(3.4rem,6.2vw,6.4rem)]' : 'text-[clamp(3.6rem,9.5vw,9.5rem)]'} ${className}`} style={{ color }}>
    {lines.map((l, i) => (
      <span key={i} className="block">
        {l}
      </span>
    ))}
  </h2>
);

const RoundBtn: React.FC<{ onClick: () => void; dir: 'l' | 'r' }> = ({ onClick, dir }) => (
  <button onClick={onClick} className="w-12 h-12 rounded-full border border-[var(--ink)] flex items-center justify-center hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors" aria-label={dir === 'l' ? 'prev' : 'next'}>
    {dir === 'l' ? <ArrowLeft size={18} /> : <ArrowRight size={18} />}
  </button>
);

/* ---------- Sitio ---------- */
export const Site: React.FC = () => {
  const { data, language, setLanguage, setSelectedProject, setIsResumeOpen } = usePortfolio();
  const s = SS[language];
  const { profile, skillCategories, experiences, educations } = data;
  // Más recientes primero (el orden original desempata)
  const projects = useMemo(() => [...data.projects].sort((a, b) => Number(b.year) - Number(a.year)), [data.projects]);

  const [tab, setTab] = useState<'profile' | 'education' | 'experience'>('profile');
  const [active, setActive] = useState(1);
  const [stuck, setStuck] = useState(false);
  const projRef = useRef<HTMLDivElement>(null);
  const aboutRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > window.innerHeight * 0.8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => setActive(0), [tab]);

  // Tema oscuro (opcional): se recuerda en localStorage y se aplica en <html>
  const [dark, setDark] = useState(() => {
    try { return localStorage.getItem('site-theme') === 'dark'; } catch { return false; }
  });
  useEffect(() => {
    document.documentElement.dataset.siteTheme = dark ? 'dark' : 'light';
    try { localStorage.setItem('site-theme', dark ? 'dark' : 'light'); } catch { /* sin storage */ }
  }, [dark]);
  const themeLabel = language === 'en' ? 'Dark mode' : language === 'fr' ? 'Mode sombre' : 'Modo oscuro';

  const cycleLang = () => setLanguage(language === 'es' ? 'en' : language === 'en' ? 'fr' : 'es');
  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  const scrollRow = (ref: React.RefObject<HTMLDivElement | null>, dir: number) => ref.current?.scrollBy({ left: dir * 360, behavior: 'smooth' });

  const languages = skillCategories.flatMap((c) => c.skills).filter((k) => k.category === 'Idiomas');
  const github = profile.socialLinks.find((l) => l.platform === 'github');
  const linkedin = profile.socialLinks.find((l) => l.platform === 'linkedin');
  const phone = profile.socialLinks.find((l) => l.platform === 'phone');

  // Tarjetas numeradas del bloque "Sobre mí" según la pestaña
  const cards = useMemo<InfoCard[]>(() => {
    if (tab === 'education') {
      const degree = educations[0];
      return [
        { title: degree.degree, meta: degree.period, body: `${degree.institution}${degree.honors ? ' · ' + degree.honors : ''}`, icon: 'Sparkles', issuer: 'upc' },
        ...CERTIFICATES.map((c) => ({ title: c.title, meta: `${c.issuerLabel ?? ISSUERS[c.issuer].name} · ${c.date}`, body: '', icon: 'Sparkles', issuer: c.issuer as string, pdf: c.pdf ? asset(`certificates/${c.pdf}`) : c.url, image: c.image && asset(c.image) })),
      ];
    }
    if (tab === 'experience')
      return experiences.map((e) => ({ title: e.role, meta: `${e.company} · ${e.period}`, body: e.description, icon: 'Cpu', ...(/mand/i.test(e.company) ? { image: asset('logos/mandu.jpg'), fill: true } : /fortunato/i.test(e.company) ? { image: asset('logos/fortunato.jpg'), fill: true } : {}) }));
    return profile.coreValues.map((v) => ({ title: v.title, meta: '', body: v.description, icon: v.icon }));
  }, [tab, educations, experiences, profile.coreValues]);

  const nav = [
    { id: 'about', label: s.nav.about },
    { id: 'projects', label: s.nav.projects },
    { id: 'skills', label: s.nav.skills },
    { id: 'contact', label: s.nav.contact },
  ];

  return (
    <div className="bg-[var(--paper)] text-[var(--ink)] transition-colors duration-300">
      {/* Menú flotante (aparece al bajar) */}
      <div className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 transition-all duration-500 ${stuck ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-6 pointer-events-none'}`}>
        <nav className="flex items-center gap-1 bg-[var(--block)] text-white rounded-full p-1.5 shadow-xl">
          <button onClick={() => scrollTo('top')} className="font-display text-2xl px-4 leading-none pt-1">
            AC®
          </button>
          {nav.map((n) => (
            <button key={n.id} onClick={() => scrollTo(n.id)} className="px-4 py-2 text-[14px] rounded-full hover:bg-white/15 transition-colors">
              {n.label}
            </button>
          ))}
          <button onClick={cycleLang} className="px-3 py-2 text-[13px] uppercase rounded-full bg-white/15">
            {language}
          </button>
          <button onClick={() => setDark((d) => !d)} aria-label={themeLabel} title={themeLabel} className="w-9 h-9 flex items-center justify-center rounded-full bg-white/15">
            {dark ? <Sun size={15} /> : <Moon size={15} />}
          </button>
        </nav>
      </div>

      {/* ================= HERO ================= */}
      <section id="top" className="p-3 md:p-4" style={{ background: C.blue }}>
        <div className="relative rounded-[28px] overflow-hidden min-h-[640px] h-[calc(100vh-110px)] max-h-[860px] bg-[#222]">
          <img src={HERO_IMG} alt="" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-black/30" />

          {/* barra superior */}
          <div className="relative z-10 flex items-start justify-between px-6 md:px-9 pt-6 md:pt-8 text-white">
            <button onClick={() => scrollTo('top')} className="font-display text-3xl md:text-4xl leading-none">
              AINHOA<sup className="text-sm ml-0.5">®</sup>
            </button>
            <div className="hidden md:grid grid-cols-2 gap-x-14 gap-y-1 text-[10px] tracking-[0.14em] uppercase pt-1">
              {nav.map((n) => (
                <button key={n.id} onClick={() => scrollTo(n.id)} className="text-left hover:opacity-70">
                  {n.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <button onClick={cycleLang} className="flex items-center gap-1 border border-white/60 rounded-full px-3 py-1.5 text-[12px] uppercase backdrop-blur-sm hover:bg-white/15">
                {language} <ChevronDown size={13} />
              </button>
              <button onClick={() => setIsResumeOpen(true)} className="hidden sm:block border border-white/60 rounded-full px-4 py-1.5 text-[12px] uppercase backdrop-blur-sm hover:bg-white/15">
                CV
              </button>
              <button onClick={() => setDark((d) => !d)} aria-label={themeLabel} title={themeLabel} className="w-9 h-9 flex items-center justify-center border border-white/60 rounded-full backdrop-blur-sm hover:bg-white/15">
                {dark ? <Sun size={15} /> : <Moon size={15} />}
              </button>
              <Menu size={22} className="md:hidden" />
            </div>
          </div>

          {/* título gigante */}
          <div className="absolute inset-x-0 bottom-[26%] md:bottom-[24%] px-5 md:px-9 z-10">
            <p className="font-display uppercase text-[#fcd116] text-[clamp(2.2rem,5vw,5rem)] leading-none mb-1 md:mb-2 drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)]">{s.heroHello}</p>
            <h1 className="font-display uppercase text-white leading-[0.84] md:whitespace-nowrap text-[clamp(3.4rem,10.2vw,12rem)] tracking-[-0.01em]">
              {profile.name}
            </h1>
          </div>

          {/* headline */}
          <div className="absolute z-10 left-5 md:left-9 bottom-6 md:bottom-8 max-w-[520px] md:max-w-[560px] pr-44 md:pr-0 text-white/90 text-[12px] md:text-[14px] leading-relaxed">
            {profile.headline}
          </div>

          {/* pestaña negra con CTA */}
          <button
            onClick={() => scrollTo('projects')}
            className="absolute z-10 bottom-0 right-0 bg-[var(--block)] text-white rounded-tl-[28px] px-7 md:px-10 pt-6 pb-5 md:pb-6 flex items-center gap-3 text-[14px] hover:gap-5 transition-all"
          >
            {s.heroCta} <ArrowRight size={16} />
          </button>
        </div>

        {/* cifras */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-0 px-4 md:px-12 py-10 md:py-14 max-w-[1500px] mx-auto">
          {profile.stats.map((st, i) => (
            <Reveal key={st.label} delay={i * 0.1} className={`lg:px-8 ${i ? 'lg:border-l lg:border-[var(--ink-40)]' : ''}`}>
              <p className="font-display uppercase text-[clamp(3rem,6vw,5.2rem)] leading-none">{st.value}</p>
              <p className="text-[12px] leading-snug mt-2 max-w-[240px] opacity-80">
                {st.label}. {st.sublabel}
              </p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ================= SOBRE MÍ (amarillo) ================= */}
      <section id="about" className="px-5 md:px-12 py-20 md:py-28" style={{ background: C.yellow }}>
        <div className="max-w-[1500px] mx-auto">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <Reveal>
              <Title lines={[s.aboutTitle]} />
            </Reveal>
            <div className="flex items-center gap-6 text-lg md:text-xl pb-2">
              {(['profile', 'education', 'experience'] as const).map((k) => (
                <button
                  key={k}
                  onClick={() => setTab(k)}
                  className={`font-display uppercase text-3xl md:text-4xl tracking-wide pb-1 border-b-2 transition-opacity ${tab === k ? 'border-[var(--ink)]' : 'border-transparent opacity-40 hover:opacity-70'}`}
                >
                  {s.tabs[k]}
                </button>
              ))}
            </div>
          </div>

          {tab === 'profile' && (
            <Reveal className="mt-10 flex flex-col-reverse md:flex-row md:items-start gap-8 md:gap-14">
              <div className="grid md:grid-cols-2 gap-x-14 gap-y-4 text-[15px] leading-relaxed max-w-4xl flex-1">
              {profile.bioParagraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              {languages.length > 0 && (
                <div className="md:col-span-2 mt-4 flex flex-wrap items-center gap-3">
                  <span className="font-display uppercase text-3xl mr-2">{s.languages}</span>
                  {languages.map((l) => (
                    <span key={l.name} className="border border-[var(--ink)] rounded-full px-4 py-1.5 text-[14px] bg-[var(--ink-15)]">
                      {l.name}
                    </span>
                  ))}
                </div>
              )}
              </div>
              <img
                src={asset('ainhoa.png')}
                alt={profile.name}
                className="w-36 md:w-44 aspect-[6/7] object-cover rounded-[28px] border-2 border-[var(--ink)] shrink-0"
              />
            </Reveal>
          )}

          <div className="mt-12 flex items-center gap-4 justify-end mb-5">
            <span className="text-sm opacity-70">
              {Math.min(active + 1, cards.length)}/{cards.length}
            </span>
            <RoundBtn dir="l" onClick={() => aboutRef.current?.scrollBy({ left: -340, behavior: 'smooth' })} />
            <RoundBtn dir="r" onClick={() => aboutRef.current?.scrollBy({ left: 340, behavior: 'smooth' })} />
          </div>

          <div ref={aboutRef} className="flex gap-4 overflow-x-auto no-scrollbar snap-x pb-2 items-stretch" key={tab}>
            {cards.map((c, i) => {
              const on = active === i;
              return (
                <motion.article
                  key={c.title + i}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => setActive(i)}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08, duration: 0.6 }}
                  className={`snap-start shrink-0 cursor-pointer transition-all duration-500 flex flex-col p-4 ${on ? 'w-[340px] md:w-[400px]' : 'w-[250px] md:w-[280px]'}`}
                  style={{ background: on ? C.gold : 'transparent', color: on ? '#0e0e0e' : undefined }}
                >
                  <p className="font-display text-6xl leading-none mb-3">{String(i + 1).padStart(2, '0')}</p>
                  <div
                    className="h-[210px] md:h-[250px] flex items-center justify-center text-[#0e0e0e]"
                    style={{ background: (c.issuer && ISSUERS[c.issuer].tileBg) || TILE[i % TILE.length] }}
                  >
                    {c.image ? (
                      <img src={c.image} alt={c.title} className={c.fill ? 'h-full w-full object-cover' : 'h-full w-auto max-w-full object-contain p-3'} loading="lazy" />
                    ) : c.issuer ? (
                      ISSUERS[c.issuer].logo ? (
                        <img src={asset(ISSUERS[c.issuer].logo)} alt={ISSUERS[c.issuer].name} className="h-24 md:h-28 w-auto max-w-[75%] object-contain" loading="lazy" />
                      ) : (
                        <span className="font-display text-7xl md:text-8xl leading-none" style={{ color: ISSUERS[c.issuer].color }}>
                          {ISSUERS[c.issuer].badge}
                        </span>
                      )
                    ) : (
                      ICONS[c.icon] ?? <Sparkles size={56} strokeWidth={1.2} />
                    )}
                  </div>
                  <div className="flex items-start justify-between gap-3 mt-3">
                    <h3 className="font-display uppercase text-3xl md:text-[2rem] leading-[0.95]">{c.title}</h3>
                    {c.pdf ? (
                      <a
                        href={c.pdf}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        aria-label="PDF"
                        className="shrink-0 mt-1 w-9 h-9 -mr-1 rounded-full border border-[var(--ink)] flex items-center justify-center hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors"
                      >
                        <ArrowUpRight size={18} />
                      </a>
                    ) : null}
                  </div>
                  {c.meta && <p className="text-[12px] opacity-70 mt-1">{c.meta}</p>}
                  {c.body && <p className={`text-[11.5px] leading-snug mt-2 overflow-hidden transition-all duration-500 ${on ? 'max-h-48 opacity-100' : 'max-h-[3.3rem] opacity-70'}`}>{c.body}</p>}
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= PROYECTOS (durazno) ================= */}
      <section id="projects" className="px-5 md:px-12 py-20 md:py-28" style={{ background: C.peach }}>
        <div className="max-w-[1500px] mx-auto grid lg:grid-cols-[minmax(340px,460px)_minmax(0,1fr)] gap-12">
          <div className="lg:sticky lg:top-24 self-start">
            <Reveal>
              <Title side lines={s.projectsTitle} />
              <p className="text-[15px] leading-relaxed mt-8 max-w-sm">{s.projectsDesc}</p>
              <div className="mt-8">{github && <Pill href={github.url}>{s.projectsCta} <ArrowRight size={16} /></Pill>}</div>
              <div className="flex items-center gap-3 mt-10">
                <RoundBtn dir="l" onClick={() => scrollRow(projRef, -1)} />
                <RoundBtn dir="r" onClick={() => scrollRow(projRef, 1)} />
              </div>
            </Reveal>
          </div>

          <div ref={projRef} className="flex gap-5 overflow-x-auto no-scrollbar snap-x pb-2 -mr-5 md:-mr-12 pr-5 md:pr-12">
            {projects.map((p: ProjectItem, i) => {
              return (
              <motion.button
                key={p.id}
                onClick={() => setSelectedProject(p)}
                initial={{ opacity: 0, x: 60 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '0px -5% 0px 0px' }}
                transition={{ duration: 0.6, delay: Math.min(i, 3) * 0.08 }}
                className="group relative snap-start shrink-0 w-[300px] md:w-[340px] h-[520px] md:h-[600px] rounded-[22px] overflow-hidden text-left text-white cursor-pointer"
              >
                <img src={p.image} alt={p.title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" referrerPolicy="no-referrer" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/25" />
                <div className="absolute top-4 left-4 right-4 flex items-start justify-between text-[11px] uppercase tracking-wider">
                  <span className="bg-white/25 backdrop-blur-md rounded-full px-3 py-1">{p.category}</span>
                  <span className="bg-white/25 backdrop-blur-md rounded-full px-3 py-1">★ {p.year}</span>
                </div>
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <h3 className="font-display uppercase text-[2.6rem] leading-[0.9]">{p.title.split(' — ')[0]}</h3>
                  <p className="text-[12px] leading-snug mt-3 text-white/85 line-clamp-4">{p.description}</p>
                  <span className="inline-flex items-center gap-2 mt-4 text-[13px] border-b border-white/70 pb-0.5 group-hover:gap-3 transition-all">
                    {s.viewProject} <ArrowRight size={14} />
                  </span>
                </div>
              </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= HABILIDADES (rosa) ================= */}
      <section id="skills" className="px-5 md:px-12 py-20 md:py-28" style={{ background: C.pink }}>
        <div className="max-w-[1500px] mx-auto grid lg:grid-cols-[minmax(340px,460px)_minmax(0,1fr)] gap-12">
          <Reveal>
            <Title side lines={s.skillsTitle} />
            <p className="text-[15px] leading-relaxed mt-8 max-w-sm">{s.skillsDesc}</p>
            <div className="mt-8">
              <Pill onClick={() => setIsResumeOpen(true)}>
                {s.skillsCta} <ArrowRight size={16} />
              </Pill>
            </div>
          </Reveal>

          <div className="grid sm:grid-cols-2 gap-x-12 gap-y-2">
            {skillCategories.map((c, i) => (
              <Reveal key={c.id} delay={(i % 2) * 0.08} className="border-t border-[var(--ink)] py-6 group">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="font-display uppercase text-[2.6rem] md:text-5xl leading-[0.92] group-hover:text-[#d4407a] transition-colors">{c.title}</h3>
                </div>
                <p className="text-[12.5px] leading-snug mt-3 max-w-sm opacity-80">{c.description}</p>
                <div className="flex flex-wrap gap-1.5 mt-4">
                  {c.skills.slice(0, 10).map((sk) => (
                    <span key={sk.name} className="border border-[var(--ink-70)] rounded-full px-3 py-1 text-[11.5px]">
                      {sk.name}
                    </span>
                  ))}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================= CONTACTO (azul) ================= */}
      <section id="contact" className="p-3 md:p-4" style={{ background: C.blue }}>
        <div className="rounded-[28px] bg-[var(--block)] text-white px-6 md:px-12 py-16 md:py-24">
          <div className="max-w-[1500px] mx-auto">
            <Reveal>
              <h2 className="font-display uppercase leading-[0.84] text-[clamp(4rem,13vw,13rem)]">
                {s.contactTitle.map((l, i) => (
                  <span key={i} className={`block ${i ? 'text-[#fcbf9b]' : ''}`}>
                    {l}
                  </span>
                ))}
              </h2>
            </Reveal>
            <div className="grid md:grid-cols-2 gap-10 mt-12 items-end">
              <Reveal>
                <p className="text-[15px] leading-relaxed max-w-md text-white/80">{s.contactDesc}</p>
                <div className="flex flex-wrap gap-3 mt-7">
                  <Pill href={`mailto:${profile.email}`} light>
                    <Mail size={16} /> {s.contactCta}
                  </Pill>
                  {linkedin && (
                    <Pill href={linkedin.url} className="!bg-white/10 !text-white border border-white/30">
                      <Linkedin size={16} /> LinkedIn
                    </Pill>
                  )}
                  {github && (
                    <Pill href={github.url} className="!bg-white/10 !text-white border border-white/30">
                      <Github size={16} /> GitHub
                    </Pill>
                  )}
                </div>
              </Reveal>
              <Reveal delay={0.1} className="text-[14px] space-y-2 md:text-right text-white/80">
                <a href={`mailto:${profile.email}`} className="font-display uppercase text-3xl md:text-5xl text-white hover:text-[#fcbf9b] transition-colors break-all block">
                  {profile.email}
                </a>
                {phone && (
                  <p className="flex items-center md:justify-end gap-2">
                    <Phone size={14} /> {phone.username}
                  </p>
                )}
                <p className="flex items-center md:justify-end gap-2">
                  <MapPin size={14} /> {profile.location}
                </p>
              </Reveal>
            </div>
          </div>
        </div>
        <p className="text-center text-[12px] py-5 opacity-70">
          © {new Date().getFullYear()} {profile.name} · {s.rights}
        </p>
      </section>
    </div>
  );
};
