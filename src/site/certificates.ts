// Certificados (PDF en /public/certificates) con el emisor de cada uno.
export interface Issuer {
  name: string;
  logo?: string; // /logos/*.png
  badge?: string; // siglas si no hay logo de buena calidad
  color: string;
  tileBg?: string; // fondo del cuadrado si el logo es claro
}

export const ISSUERS: Record<string, Issuer> = {
  upc: { name: 'UPC', logo: '/logos/upc.edu.pe.png', color: '#e30613' },
  umich: { name: 'University of Michigan', logo: '/logos/umich.edu.png', color: '#00274c' },
  upenn: { name: 'University of Pennsylvania', logo: '/logos/upenn.edu.png', color: '#011f5b' },
  umd: { name: 'University of Maryland', logo: '/logos/umd.edu.png', color: '#e21833' },
  google: { name: 'Google Cloud', logo: '/logos/google.com.png', color: '#4285f4' },
  learnquest: { name: 'LearnQuest', logo: '/logos/learnquest.png', color: '#f58220', tileBg: '#1a2b4a' },
};

export interface Certificate {
  title: string;
  issuer: keyof typeof ISSUERS;
  issuerLabel?: string; // si el emisor mostrado difiere del nombre del logo
  date: string;
  pdf: string; // archivo dentro de /certificates ('' = aún sin PDF)
  url?: string; // enlace externo (badge público) si no hay PDF
  image?: string; // imagen del badge, reemplaza al logo del emisor
}

// Especializaciones de Coursera, más recientes primero
export const CERTIFICATES: Certificate[] = [
  { title: 'Survey Data Collection and Analytics', issuer: 'umd', issuerLabel: 'University of Maryland & University of Michigan', date: 'Jul 2026', pdf: 'Survey_specialization.pdf' },
  { title: 'Generative AI Leader Certification', issuer: 'google', issuerLabel: 'Google Skills', date: 'Jun 2026', pdf: '', url: 'https://www.skills.google/public_profiles/492bfa33-c3ca-4530-9f5f-1ba0bf88b3d5/badges/25038985' },
  { title: 'Culture-Driven Team Building', issuer: 'upenn', date: 'Dic 2025', pdf: 'Culture_specialization.pdf' },
  { title: 'Python for Everybody', issuer: 'umich', date: 'Nov 2025', pdf: 'PythonForEverybody_Course.pdf' },
  { title: 'Introduction to Generative AI (Badge)', issuer: 'google', issuerLabel: 'Google Skills', date: 'Nov 2025', pdf: '', url: 'https://www.skills.google/public_profiles/492bfa33-c3ca-4530-9f5f-1ba0bf88b3d5/badges/20268097', image: '/badges/intro-generative-ai.png' },
  { title: 'Machine Learning on Google Cloud', issuer: 'google', date: 'Jul 2025', pdf: 'GoogleCloud_specialization.pdf' },
  { title: 'Scrum Master Certification', issuer: 'learnquest', date: 'Abr 2025', pdf: 'ScrumMasterCertification.pdf' },
  { title: 'Good with Words: Writing and Editing', issuer: 'umich', date: 'Oct 2024', pdf: 'WritingEditing_specialization.pdf' },
];
