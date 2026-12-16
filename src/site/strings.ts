import { Language } from '../types';

export interface SiteStrings {
  nav: { about: string; projects: string; skills: string; contact: string };
  heroCta: string;
  heroHello: string;
  aboutTitle: string;
  tabs: { profile: string; education: string; experience: string };
  projectsTitle: [string, string];
  projectsDesc: string;
  projectsCta: string;
  viewProject: string;
  skillsTitle: [string, string];
  skillsDesc: string;
  skillsCta: string;
  contactTitle: [string, string];
  contactDesc: string;
  contactCta: string;
  rights: string;
  menu: string;
  languages: string;
}

export const SS: Record<Language, SiteStrings> = {
  es: {
    nav: { about: 'Sobre mí', projects: 'Proyectos', skills: 'Habilidades', contact: 'Contacto' },
    heroCta: 'Ver proyectos',
    heroHello: 'Hola, soy',
    aboutTitle: 'SOBRE MÍ',
    tabs: { profile: 'Perfil', education: 'Formación', experience: 'Experiencia' },
    projectsTitle: ['PROYECTOS', 'DESTACADOS'],
    projectsDesc: 'Una selección de lo que he construido: plataformas, landing pages y automatización de pruebas.',
    projectsCta: 'Ver mi GitHub',
    viewProject: 'Ver proyecto',
    skillsTitle: ['HABILIDADES', '& STACK'],
    skillsDesc: 'Las herramientas con las que construyo y aseguro la calidad del software, de las pruebas manuales a la automatización.',
    skillsCta: 'Ver mi CV',
    contactTitle: ['TRABAJEMOS', 'JUNTOS'],
    contactDesc: 'Disponible para oportunidades en Software Engineering. Escríbeme y conversamos.',
    contactCta: 'Escribir un correo',
    rights: 'Todos los derechos reservados',
    menu: 'Menú',
    languages: 'Idiomas',
  },
  en: {
    nav: { about: 'About', projects: 'Projects', skills: 'Skills', contact: 'Contact' },
    heroCta: 'See projects',
    heroHello: "Hi, I'm",
    aboutTitle: 'ABOUT ME',
    tabs: { profile: 'Profile', education: 'Education', experience: 'Experience' },
    projectsTitle: ['FEATURED', 'PROJECTS'],
    projectsDesc: 'A selection of what I have built: platforms, landing pages and test automation.',
    projectsCta: 'See my GitHub',
    viewProject: 'View project',
    skillsTitle: ['SKILLS', '& STACK'],
    skillsDesc: 'The tools I use to build and ensure software quality, from manual testing to automation.',
    skillsCta: 'View my CV',
    contactTitle: ["LET'S WORK", 'TOGETHER'],
    contactDesc: 'Available for Software Engineering opportunities. Write to me and let us talk.',
    contactCta: 'Send an email',
    rights: 'All rights reserved',
    menu: 'Menu',
    languages: 'Languages',
  },
  fr: {
    nav: { about: 'À propos', projects: 'Projets', skills: 'Compétences', contact: 'Contact' },
    heroCta: 'Voir les projets',
    heroHello: 'Salut, je suis',
    aboutTitle: 'À PROPOS',
    tabs: { profile: 'Profil', education: 'Formation', experience: 'Expérience' },
    projectsTitle: ['PROJETS', 'EN VEDETTE'],
    projectsDesc: "Une sélection de ce que j'ai construit : plateformes, landing pages et automatisation des tests.",
    projectsCta: 'Voir mon GitHub',
    viewProject: 'Voir le projet',
    skillsTitle: ['COMPÉTENCES', '& STACK'],
    skillsDesc: "Les outils avec lesquels je construis et j'assure la qualité du logiciel, des tests manuels à l'automatisation.",
    skillsCta: 'Voir mon CV',
    contactTitle: ['TRAVAILLONS', 'ENSEMBLE'],
    contactDesc: "Disponible pour des opportunités en Software Engineering. Écrivez-moi et discutons.",
    contactCta: 'Envoyer un e-mail',
    rights: 'Tous droits réservés',
    menu: 'Menu',
    languages: 'Langues',
  },
};
