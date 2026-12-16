import { Language } from '../types';

export interface GalleryStrings {
  kicker: string;
  title: string;
  desc: string;
  tour: string;
  rooms: { name: string; short: string; desc: string }[];
  plan: string;
  planHint: string;
  roomHint: string;
  prev: string;
  next: string;
  who: string;
  bio: string;
  socials: string;
  profile: string;
  stats: string;
  values: string;
  stack: string;
  experience: string;
  education: string;
  contact: string;
  thanks: string;
  viewProject: string;
  cv: string;
}

export const GS: Record<Language, GalleryStrings> = {
  es: {
    kicker: 'Bienvenidos a la',
    title: 'Galería',
    desc: 'Un recorrido por mi trayectoria como QA y desarrolladora: quién soy, qué sé hacer y las obras que he construido. Camina las salas, acércate a cada pieza y atraviesa las puertas.',
    tour: 'I · Presentación   —   II · Skills, Stack y Conocimientos   —   III · IV · Exhibición de Proyectos',
    rooms: [
      { name: 'Sala I · Presentación', short: 'Presentación', desc: 'Quién soy, qué estudio y dónde encontrarme.' },
      { name: 'Sala II · Skills & Stack', short: 'Skills & Stack', desc: 'Primera exhibición: habilidades, stack, experiencia y conocimientos.' },
      { name: 'Sala III · Proyectos I', short: 'Proyectos I', desc: 'Segunda exhibición: primeras obras del portafolio.' },
      { name: 'Sala IV · Proyectos II', short: 'Proyectos II', desc: 'Tercera exhibición: más obras y contacto final.' },
    ],
    plan: 'Plano',
    planHint: 'Arrastra para desplazar · Rueda para acercar · Shift+arrastrar para girar · Click en una sala para entrar',
    roomHint: 'Arrastra para mirar · Rueda para acercarte · Shift+arrastrar para moverte · Click en las puertas para cambiar de sala',
    prev: 'Anterior',
    next: 'Siguiente',
    who: 'Quién soy',
    bio: 'Sobre mí',
    socials: 'Redes & Contacto',
    profile: 'Perfil',
    stats: 'En cifras',
    values: 'Valores',
    stack: 'Stack',
    experience: 'Experiencia',
    education: 'Formación',
    contact: 'Contacto',
    thanks: 'Gracias por la visita',
    viewProject: 'Ver proyecto',
    cv: 'CV',
  },
  en: {
    kicker: 'Welcome to the',
    title: 'Gallery',
    desc: 'A tour through my path as a QA engineer and developer: who I am, what I can do and the works I have built. Walk the rooms, step closer to each piece and pass through the doors.',
    tour: 'I · Introduction   —   II · Skills, Stack & Knowledge   —   III · IV · Project Exhibition',
    rooms: [
      { name: 'Room I · Introduction', short: 'Introduction', desc: 'Who I am, what I study and where to find me.' },
      { name: 'Room II · Skills & Stack', short: 'Skills & Stack', desc: 'First exhibition: skills, stack, experience and knowledge.' },
      { name: 'Room III · Projects I', short: 'Projects I', desc: 'Second exhibition: first works of the portfolio.' },
      { name: 'Room IV · Projects II', short: 'Projects II', desc: 'Third exhibition: more works and final contact.' },
    ],
    plan: 'Floor plan',
    planHint: 'Drag to pan · Wheel to zoom · Shift+drag to rotate · Click a room to enter',
    roomHint: 'Drag to look around · Wheel to move closer · Shift+drag to move · Click the doors to change room',
    prev: 'Previous',
    next: 'Next',
    who: 'Who I am',
    bio: 'About me',
    socials: 'Social & Contact',
    profile: 'Profile',
    stats: 'In numbers',
    values: 'Values',
    stack: 'Stack',
    experience: 'Experience',
    education: 'Education',
    contact: 'Contact',
    thanks: 'Thank you for visiting',
    viewProject: 'View project',
    cv: 'CV',
  },
  fr: {
    kicker: 'Bienvenue à la',
    title: 'Galerie',
    desc: "Un parcours à travers mon chemin de QA et développeuse : qui je suis, ce que je sais faire et les œuvres que j'ai construites. Parcourez les salles, approchez-vous de chaque pièce et franchissez les portes.",
    tour: 'I · Présentation   —   II · Compétences, Stack et Savoirs   —   III · IV · Exposition de Projets',
    rooms: [
      { name: 'Salle I · Présentation', short: 'Présentation', desc: "Qui je suis, ce que j'étudie et où me trouver." },
      { name: 'Salle II · Compétences & Stack', short: 'Compétences & Stack', desc: 'Première exposition : compétences, stack, expérience et savoirs.' },
      { name: 'Salle III · Projets I', short: 'Projets I', desc: 'Deuxième exposition : premières œuvres du portfolio.' },
      { name: 'Salle IV · Projets II', short: 'Projets II', desc: 'Troisième exposition : autres œuvres et contact final.' },
    ],
    plan: 'Plan',
    planHint: 'Glisser pour déplacer · Molette pour zoomer · Maj+glisser pour tourner · Cliquer une salle pour entrer',
    roomHint: 'Glisser pour regarder · Molette pour approcher · Maj+glisser pour se déplacer · Cliquer sur les portes pour changer de salle',
    prev: 'Précédent',
    next: 'Suivant',
    who: 'Qui je suis',
    bio: 'À propos',
    socials: 'Réseaux & Contact',
    profile: 'Profil',
    stats: 'En chiffres',
    values: 'Valeurs',
    stack: 'Stack',
    experience: 'Expérience',
    education: 'Formation',
    contact: 'Contact',
    thanks: 'Merci de votre visite',
    viewProject: 'Voir le projet',
    cv: 'CV',
  },
};
