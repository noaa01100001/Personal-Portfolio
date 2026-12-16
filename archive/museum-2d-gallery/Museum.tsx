import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Github, Linkedin, Mail, Phone, ArrowUpRight, Globe } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { GS, GalleryStrings } from './strings';
import { ProjectItem, SkillCategory, SocialLink } from '../types';
import { Bench, Bust, INK, Lamp, Nail, Plant, Stairs, Statue, Sunburst, Vase, Visitor } from './art';

const ROMAN = ['1', '2', '3', '4'];
const LEVEL: Record<string, number> = { Expert: 4, Advanced: 3, Proficient: 2, Exploring: 1 };

const X = {
  es: { hello: '¡Pasen y miren con calma!', scroll: 'Baja para recorrer las salas', exit: 'Salida', exitHint: 'Escríbeme', floor: 'Planta', open: 'Abrir' },
  en: { hello: 'Come in, take your time!', scroll: 'Scroll to tour the rooms', exit: 'Exit', exitHint: 'Write to me', floor: 'Floor', open: 'Open' },
  fr: { hello: 'Entrez, prenez votre temps !', scroll: 'Faites défiler pour visiter les salles', exit: 'Sortie', exitHint: 'Écrivez-moi', floor: 'Étage', open: 'Ouvrir' },
} as const;

/* ---------- Marco de cuadro (dorado con contorno de tinta) ---------- */
const Frame: React.FC<{
  children: React.ReactNode;
  className?: string;
  oval?: boolean;
  tilt?: number;
  onClick?: () => void;
  href?: string;
  delay?: number;
}> = ({ children, className = '', oval, tilt = 0, onClick, href, delay = 0 }) => {
  const inner = (
    <div className={`frame ${oval ? 'frame-oval' : ''} ${onClick || href ? 'frame-click' : ''}`}>
      <div className="frame-mat">{children}</div>
    </div>
  );
  return (
    <motion.div
      initial={{ opacity: 0, y: 28, rotate: tilt }}
      whileInView={{ opacity: 1, y: 0, rotate: tilt }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.6, delay, ease: 'easeOut' }}
      className={`relative ${className}`}
    >
      <Nail />
      {href ? (
        <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className="block">
          {inner}
        </a>
      ) : onClick ? (
        <button onClick={onClick} className="block w-full text-left">
          {inner}
        </button>
      ) : (
        inner
      )}
    </motion.div>
  );
};

/* ---------- Cartela / título de sala ---------- */
const RoomTag: React.FC<{ index: number; strings: GalleryStrings }> = ({ index, strings }) => (
  <motion.div
    initial={{ opacity: 0, x: -24 }}
    whileInView={{ opacity: 1, x: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.6 }}
    className="mb-10 max-w-2xl"
  >
    <div className="flex items-center gap-3 font-mono text-[14px] tracking-[0.3em] uppercase">
      <span className="inline-flex items-center justify-center w-9 h-9 border-2 border-[#1b1410] rounded-full bg-[#fbe9d6] font-mono text-lg tracking-normal">
        {ROMAN[index]}
      </span>
      <span>{strings.rooms[index].name.split('·')[0].trim().replace(/\s[IV]+$/, ' ' + (index + 1))}</span>
    </div>
    <h2 className="font-serif text-6xl md:text-8xl leading-[0.95] mt-3">{strings.rooms[index].short}</h2>
    <svg viewBox="0 0 300 12" className="w-56 mt-3" fill="none" aria-hidden>
      <path d="M2 7 Q 20 -2 38 7 T 74 7 T 110 7 T 146 7 T 182 7 T 218 7 T 254 7 T 298 7" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
    </svg>
    <p className="font-hand text-2xl md:text-3xl mt-3 leading-snug">{strings.rooms[index].desc}</p>
  </motion.div>
);

/* ---------- Planta (sección del edificio) ---------- */
const Floor: React.FC<{ id: string; children: React.ReactNode; stairs?: boolean }> = ({ id, children, stairs }) => (
  <section id={id} data-floor className="relative">
    <div className="wall relative px-5 md:px-16 pt-28 pb-24">
      <div className="max-w-[1240px] mx-auto relative">{children}</div>
      {stairs && <Stairs className="hidden md:block absolute right-6 -bottom-px w-44 z-[1]" />}
    </div>
    <div className="floor-strip" />
  </section>
);

const Visitors: React.FC<{ items: { left: string; coat?: string; skirt?: boolean; scarf?: string; flip?: boolean; look?: boolean; h?: number }[] }> = ({ items }) => (
  <div className="pointer-events-none absolute inset-x-0 -bottom-24 h-0 z-[2]">
    {items.map((v, i) => (
      <Visitor
        key={i}
        coat={v.coat}
        skirt={v.skirt}
        scarf={v.scarf}
        flip={v.flip}
        look={v.look}
        className="absolute bottom-0 visitor"
        style={{ left: v.left, height: v.h ?? 84, animationDelay: `${i * 0.7}s` }}
      />
    ))}
  </div>
);

/* ---------- Contenido ---------- */
const iconFor = (l: SocialLink) =>
  l.platform === 'github' ? <Github size={18} /> : l.platform === 'linkedin' ? <Linkedin size={18} /> : l.platform === 'email' ? <Mail size={18} /> : l.platform === 'phone' ? <Phone size={18} /> : <Globe size={18} />;

const Dots: React.FC<{ level: string }> = ({ level }) => (
  <span className="inline-flex gap-1" aria-label={level}>
    {[0, 1, 2, 3].map((d) => (
      <span key={d} className={`w-2.5 h-2.5 rounded-full border-[1.5px] border-[#1b1410] ${d < (LEVEL[level] ?? 2) ? 'bg-[#1b1410]' : 'bg-transparent'}`} />
    ))}
  </span>
);

const SkillFrame: React.FC<{ cat: SkillCategory; k: number; strings: GalleryStrings }> = ({ cat, k, strings }) => (
  <Frame className={k % 3 === 1 ? 'lg:mb-10' : ''} tilt={k % 2 ? 0.4 : -0.4} delay={(k % 3) * 0.08}>
    <div className="px-3 py-2 min-w-0">
      <p className="font-mono text-[13px] tracking-[0.3em] uppercase opacity-90">
        {strings.stack} · {ROMAN[k] ?? k + 1}
      </p>
      <h3 className="font-serif text-4xl leading-none mt-1">{cat.title}</h3>
      <p className="font-hand text-lg leading-snug mt-2 opacity-90">{cat.description}</p>
      <ul className="mt-3 divide-y divide-[#1b1410]/25 border-y-2 border-[#1b1410]">
        {cat.skills.slice(0, 9).map((s) => (
          <li key={s.name} className="flex items-center justify-between gap-3 py-1.5 text-[18px]">
            <span className="truncate">{s.name}</span>
            <span className="flex items-center gap-2 shrink-0">
              <span className="font-mono text-[13px] opacity-85">{s.years}</span>
              <Dots level={s.level} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  </Frame>
);

const sizes = [
  { w: 'md:w-[560px]', a: 'aspect-[3/2]' },
  { w: 'md:w-[330px]', a: 'aspect-[4/5]' },
  { w: 'md:w-[400px]', a: 'aspect-[4/3]' },
  { w: 'md:w-[340px]', a: 'aspect-square' },
];

const ProjectPiece: React.FC<{ p: ProjectItem; n: number; k: number; strings: GalleryStrings; onOpen: (p: ProjectItem) => void }> = ({ p, n, k, strings, onOpen }) => {
  const sz = sizes[k % sizes.length];
  return (
    <div className={`w-full ${sz.w} flex flex-col items-center`}>
      <Frame className="w-full" tilt={k % 2 ? 0.5 : -0.5} onClick={() => onOpen(p)} delay={0.05}>
        <div className={`relative overflow-hidden ${sz.a} group`}>
          <img src={p.image} alt={p.title} className="absolute inset-0 w-full h-full object-cover art-img group-hover:scale-105 transition-transform duration-500" loading="lazy" referrerPolicy="no-referrer" />
          <span className="absolute inset-x-0 bottom-0 bg-[#fbe9d6] border-t-2 border-[#1b1410] font-mono text-[14px] tracking-[0.2em] uppercase px-3 py-1.5 translate-y-full group-hover:translate-y-0 transition-transform flex justify-between">
            {strings.viewProject} <ArrowUpRight size={14} />
          </span>
        </div>
      </Frame>
      <div className="plaque mt-5 w-[85%] max-w-sm">
        <p className="font-mono text-[13px] tracking-[0.25em] uppercase opacity-90">
          {String(n).padStart(2, '0')} · {p.year}
        </p>
        <p className="font-serif text-3xl leading-tight">{p.title.split(' — ')[0]}</p>
        <p className="font-hand text-lg leading-tight opacity-85">{p.tags.slice(0, 3).join(' · ')}</p>
      </div>
    </div>
  );
};

export const Museum: React.FC = () => {
  const { data, language, setLanguage, setSelectedProject, setIsResumeOpen } = usePortfolio();
  const strings = GS[language];
  const x = X[language];
  const { profile, projects, skillCategories, experiences, educations } = data;
  const [active, setActive] = useState(0);

  const floors = ['sala-1', 'sala-2', 'sala-3', 'sala-4'];
  useEffect(() => {
    const els = floors.map((id) => document.getElementById(id)!).filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(floors.indexOf(e.target.id));
        });
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const go = (i: number) => document.getElementById(floors[i])?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const phone = useMemo(() => profile.socialLinks.find((l) => l.platform === 'phone'), [profile]);
  const roomIII = projects.slice(0, 4);
  const roomIV = projects.slice(4);

  return (
    <div className="relative">
      {/* Cabecera */}
      <header className="fixed top-0 inset-x-0 z-40 bg-[#fbe9d6]/95 backdrop-blur border-b-[3px] border-[#1b1410]">
        <div className="max-w-[1400px] mx-auto flex items-center justify-between px-5 md:px-8 py-3">
          <button onClick={() => go(0)} className="text-left leading-none">
            <span className="font-serif text-3xl md:text-4xl">{profile.name}</span>
            <span className="hidden md:block font-mono text-[13px] tracking-[0.25em] uppercase mt-1 opacity-90">{profile.role}</span>
          </button>
          <nav className="flex items-center gap-4 font-mono text-[15px] uppercase tracking-[0.18em]">
            <button onClick={() => setIsResumeOpen(true)} className="px-3 py-1 border-2 border-[#1b1410] bg-[#f0a98f] hover:bg-[#1b1410] hover:text-[#fbe9d6] transition-colors">
              {strings.cv}
            </button>
            {(['es', 'en', 'fr'] as const).map((l) => (
              <button key={l} onClick={() => setLanguage(l)} className={language === l ? 'underline underline-offset-4 decoration-2' : 'opacity-55 hover:opacity-100'}>
                {l}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Navegación lateral entre plantas */}
      <aside className="hidden lg:flex fixed right-5 top-1/2 -translate-y-1/2 z-40 flex-col items-center gap-3">
        {ROMAN.map((r, i) => (
          <button
            key={r}
            onClick={() => go(i)}
            title={strings.rooms[i].name}
            className={`w-10 h-10 rounded-full border-2 border-[#1b1410] font-mono text-xl transition-colors ${active === i ? 'bg-[#1b1410] text-[#fbe9d6]' : 'bg-[#fbe9d6] hover:bg-[#f0a98f]'}`}
          >
            {r}
          </button>
        ))}
      </aside>

      {/* ============ SALA I — Presentación ============ */}
      <Floor id="sala-1" stairs>
        <div className="grid lg:grid-cols-[380px_1fr] gap-12 items-end">
          {/* Arco de entrada */}
          <div className="relative mx-auto w-full max-w-[380px] mt-10">
            <Sunburst className="absolute -top-[58px] left-1/2 -translate-x-1/2 w-44 z-10" />
            <div className="arch">
              <p className="font-mono text-[14px] tracking-[0.3em] uppercase">{strings.kicker}</p>
              <h1 className="font-serif text-8xl md:text-9xl leading-[1.05] mt-5">{strings.title}</h1>
              <p className="font-mono text-[15px] tracking-[0.22em] uppercase mt-3">{profile.name}</p>
              <p className="font-hand text-[26px] leading-snug mt-5">{strings.desc}</p>
              <ul className="mt-6 space-y-1 font-mono text-[14px] uppercase tracking-[0.14em]">
                {strings.rooms.map((r, i) => (
                  <li key={i}>
                    <button onClick={() => go(i === 0 ? 0 : i)} className="hover:underline underline-offset-4 text-left">
                      {ROMAN[i]} — {r.short}
                    </button>
                  </li>
                ))}
              </ul>
              <p className="mt-8 font-hand text-xl opacity-90 animate-bounce">↓ {x.scroll}</p>
            </div>
          </div>

          {/* Colección: quién soy */}
          <div className="flex flex-wrap items-end justify-center gap-x-8 gap-y-12 pb-2">
            <Frame oval className="w-[210px] md:w-[240px]" tilt={-1}>
              <img src={profile.avatarUrl} alt={profile.name} className="w-full aspect-[3/4] object-cover rounded-[50%] art-img" referrerPolicy="no-referrer" />
            </Frame>

            <Frame className="w-full md:w-[390px]" tilt={0.4} delay={0.05}>
              <div className="px-3 py-2">
                <p className="font-mono text-[13px] tracking-[0.3em] uppercase opacity-90">{strings.who}</p>
                <h3 className="font-serif text-5xl leading-none mt-1">{profile.name}</h3>
                <p className="font-hand text-2xl mt-1">
                  {profile.role} · {profile.pronouns}
                </p>
                <p className="text-[19px] leading-relaxed mt-3">{profile.headline}</p>
                <p className="font-mono text-[14px] mt-3">◈ {profile.location}</p>
                <p className="font-mono text-[14px] mt-1">◈ {profile.availability}</p>
              </div>
            </Frame>

            {[0, 2].map((i) => (
              <Frame key={i} className="w-full md:w-[340px]" tilt={i ? -0.5 : 0.5} delay={0.08}>
                <div className="px-3 py-2">
                  <p className="font-mono text-[13px] tracking-[0.3em] uppercase opacity-90">
                    {strings.bio} · {i ? 2 : 1}
                  </p>
                  {profile.bioParagraphs.slice(i, i + 2).map((para, j) => (
                    <p key={j} className="text-[18px] leading-relaxed mt-2">
                      {para}
                    </p>
                  ))}
                </div>
              </Frame>
            ))}

            <Frame className="w-full md:w-[330px]" tilt={0.3}>
              <div className="px-3 py-2">
                <p className="font-mono text-[13px] tracking-[0.3em] uppercase opacity-90">{strings.stats}</p>
                <div className="grid grid-cols-2 gap-x-4 gap-y-3 mt-2">
                  {profile.stats.map((s) => (
                    <div key={s.label}>
                      <p className="font-hand text-5xl leading-none">{s.value}</p>
                      <p className="font-mono text-[13px] uppercase tracking-wider mt-1 leading-tight">{s.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </Frame>

            <div className="w-full flex flex-wrap items-end justify-center gap-5">
              {profile.socialLinks.slice(0, 4).map((l, i) => (
                <Frame key={l.id} href={l.url} className="w-[calc(50%-10px)] md:w-[200px]" tilt={i % 2 ? 0.6 : -0.6} delay={i * 0.06}>
                  <div className="px-2 py-1.5">
                    <div className="flex items-center gap-2">
                      {iconFor(l)}
                      <span className="font-mono text-[14px] uppercase tracking-wider">{l.label.split('·')[0]}</span>
                      <ArrowUpRight size={14} className="ml-auto" />
                    </div>
                    <p className="text-[14px] mt-1 break-all opacity-90">{l.username}</p>
                  </div>
                </Frame>
              ))}
            </div>
          </div>
        </div>

        <div className="hidden md:block absolute -bottom-2 left-[27%] w-16 z-[3]">
          <div className="bubble font-hand text-xl">{x.hello}</div>
        </div>
        <Plant className="hidden md:block absolute -bottom-24 left-[47%] w-20 z-[2]" />
        <Visitors items={[{ left: '28%', coat: '#2b2b33', look: true }, { left: '32%', skirt: true, scarf: '#c8452d', flip: true }]} />
      </Floor>

      {/* ============ SALA II — Skills & Stack ============ */}
      <Floor id="sala-2">
        <RoomTag index={1} strings={strings} />
        <Lamp className="hidden md:block absolute -top-24 right-[18%] w-20 -z-0" />
        <div className="flex items-end gap-6">
          <Statue className="hidden xl:block w-36 shrink-0 -mb-24 relative z-[2]" />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12 items-end flex-1">
            {skillCategories.slice(0, 6).map((c, k) => (
              <SkillFrame key={c.id} cat={c} k={k} strings={strings} />
            ))}
          </div>
          <Bust className="hidden xl:block w-28 shrink-0 -mb-24 relative z-[2]" />
        </div>

        <div className="grid md:grid-cols-2 gap-x-10 gap-y-12 mt-16 items-start">
          <Frame tilt={-0.3}>
            <div className="px-3 py-2">
              <p className="font-mono text-[13px] tracking-[0.3em] uppercase opacity-90">{strings.experience}</p>
              {experiences.map((e) => (
                <div key={e.id} className="mt-3 first:mt-1">
                  <h3 className="font-serif text-3xl leading-tight">
                    {e.role} <span className="opacity-85">—</span> {e.company}
                  </h3>
                  <p className="font-mono text-[14px] opacity-90">
                    {e.period} · {e.location}
                  </p>
                  <p className="text-[18px] leading-relaxed mt-1">{e.description}</p>
                  <p className="font-hand text-lg mt-1 opacity-85">{e.technologies.slice(0, 6).join(' · ')}</p>
                </div>
              ))}
            </div>
          </Frame>
          <Frame tilt={0.3} delay={0.08}>
            <div className="px-3 py-2">
              <p className="font-mono text-[13px] tracking-[0.3em] uppercase opacity-90">{strings.education}</p>
              {educations.map((e) => (
                <div key={e.id} className="mt-3 first:mt-1">
                  <h3 className="font-serif text-2xl leading-tight">{e.degree}</h3>
                  <p className="font-mono text-[14px] opacity-90">
                    {e.institution} · {e.period}
                  </p>
                  {e.honors && <p className="font-hand text-lg opacity-90">★ {e.honors}</p>}
                </div>
              ))}
            </div>
          </Frame>
        </div>
        <Vase className="hidden md:block absolute -bottom-24 left-[3%] w-16 z-[2]" />
        <Visitors items={[{ left: '14%', coat: '#7a3b2e', scarf: '#f2c200', look: true }, { left: '18%', skirt: true, coat: '#2b2b33' }, { left: '74%', coat: '#2b2b33', flip: true }]} />
      </Floor>

      {/* ============ SALA III — Proyectos I ============ */}
      <Floor id="sala-3" stairs>
        <RoomTag index={2} strings={strings} />
        <div className="flex flex-wrap items-end justify-center gap-x-10 gap-y-16">
          {roomIII.map((p, k) => (
            <ProjectPiece key={p.id} p={p} n={k + 1} k={k} strings={strings} onOpen={setSelectedProject} />
          ))}
        </div>
        <Bench className="hidden md:block absolute -bottom-24 left-[42%] w-56 z-[2]" />
        <Statue pose={1} className="hidden md:block absolute -bottom-24 right-[3%] w-28 z-[2]" />
        <Visitors items={[{ left: '6%', coat: '#2b2b33', look: true }, { left: '50%', skirt: true, scarf: '#c8452d', h: 78 }, { left: '53%', coat: '#7a3b2e', h: 70 }]} />
      </Floor>

      {/* ============ SALA IV — Proyectos II + salida ============ */}
      <Floor id="sala-4">
        <RoomTag index={3} strings={strings} />
        <div className="flex flex-wrap items-end justify-center gap-x-10 gap-y-16">
          {roomIV.map((p, k) => (
            <ProjectPiece key={p.id} p={p} n={roomIII.length + k + 1} k={k + 2} strings={strings} onOpen={setSelectedProject} />
          ))}
        </div>

        <div className="mt-24 grid lg:grid-cols-[1fr_340px] gap-12 items-end">
          <Frame tilt={-0.4}>
            <div className="px-4 py-3">
              <p className="font-mono text-[13px] tracking-[0.3em] uppercase opacity-90">{strings.contact}</p>
              <h3 className="font-serif text-5xl md:text-6xl leading-none mt-1">{strings.thanks}</h3>
              <a href={`mailto:${profile.email}`} className="font-hand text-3xl md:text-4xl underline decoration-2 underline-offset-4 break-all mt-3 inline-block hover:text-[#c8452d]">
                {profile.email}
              </a>
              {phone && <p className="font-mono text-[15px] mt-3">{phone.username}</p>}
              <p className="font-mono text-[14px] mt-1 opacity-90">◈ {profile.location}</p>
            </div>
          </Frame>

          {/* Puerta de salida */}
          <a href={`mailto:${profile.email}`} className="relative block mx-auto w-full max-w-[300px] mt-14">
            <Sunburst className="absolute -top-[50px] left-1/2 -translate-x-1/2 w-36 z-10" />
            <div className="arch !min-h-[300px] !pt-16 text-center">
              <p className="font-mono text-[14px] tracking-[0.4em] uppercase">{x.exit}</p>
              <p className="font-serif text-6xl leading-none mt-2">{x.exitHint}</p>
              <ArrowUpRight className="mx-auto mt-4" size={34} strokeWidth={1.6} />
            </div>
          </a>
        </div>
        <Plant className="hidden md:block absolute -bottom-24 left-[2%] w-20 z-[2]" />
        <Visitors items={[{ left: '10%', coat: '#2b2b33', look: true }, { left: '14%', skirt: true, coat: '#7a3b2e', flip: true }, { left: '62%', coat: '#2b2b33', scarf: '#f2c200' }]} />
      </Floor>

      <div className="h-8 bg-[#1b1410]" />
    </div>
  );
};
