// Certificados (PDF en /public/certificates) con el emisor de cada uno.
export interface Issuer {
  name: string;
  logo?: string; // /logos/*.png
  badge?: string; // siglas si no hay logo de buena calidad
  color: string;
}

export const ISSUERS: Record<string, Issuer> = {
  upc: { name: 'UPC', logo: '/logos/upc.edu.pe.png', color: '#e30613' },
  umich: { name: 'University of Michigan', logo: '/logos/umich.edu.png', color: '#00274c' },
  upenn: { name: 'University of Pennsylvania', logo: '/logos/upenn.edu.png', color: '#011f5b' },
  umd: { name: 'University of Maryland', logo: '/logos/umd.edu.png', color: '#e21833' },
  jhu: { name: 'Johns Hopkins University', logo: '/logos/jhu.edu.png', color: '#002d72' },
  google: { name: 'Google Cloud', logo: '/logos/google.com.png', color: '#4285f4' },
  umn: { name: 'University of Minnesota', badge: 'UMN', color: '#7a0019' },
  learnquest: { name: 'LearnQuest', badge: 'LQ', color: '#f58220' },
  puc: { name: 'Pontificia Universidad Católica de Chile', badge: 'UC', color: '#0b3d91' },
  uniandes: { name: 'Universidad de los Andes', badge: 'UA', color: '#c8102e' },
};

export interface Certificate {
  title: string;
  issuer: keyof typeof ISSUERS;
  date: string;
  pdf: string; // archivo dentro de /certificates
}

// Orden: más recientes primero
export const CERTIFICATES: Certificate[] = [
  { title: 'Dealing With Missing Data', issuer: 'umd', date: 'Jun 2026', pdf: 'DealingWithMissingData.pdf' },
  { title: 'Culture-Driven Team Building Capstone', issuer: 'upenn', date: 'Dic 2025', pdf: 'CultureTeamBuildingCapstone.pdf' },
  { title: 'Python for Everybody (Specialization)', issuer: 'umich', date: 'Nov 2025', pdf: 'PythonForEverybody_Course.pdf' },
  { title: 'Python Capstone: Retrieving, Processing & Visualizing Data', issuer: 'umich', date: 'Nov 2025', pdf: 'PythonCapstone.pdf' },
  { title: 'Using Databases with Python', issuer: 'umich', date: 'Nov 2025', pdf: 'PythonDatabases.pdf' },
  { title: 'Using Python to Access Web Data', issuer: 'umich', date: 'Nov 2025', pdf: 'PythonWebData.pdf' },
  { title: 'Python Data Structures', issuer: 'umich', date: 'Oct 2025', pdf: 'PythonDataStructures.pdf' },
  { title: 'Programming for Everybody (Python)', issuer: 'umich', date: 'Oct 2025', pdf: 'ProgrammingForEverybody_Python.pdf' },
  { title: 'The Power of Team Culture', issuer: 'upenn', date: 'Ago 2025', pdf: 'ThePowerOFTeamCulture.pdf' },
  { title: 'Building High-Performing Teams', issuer: 'upenn', date: 'Sep 2025', pdf: 'BuildingHighPerformingTeams.pdf' },
  { title: 'Machine Learning in the Enterprise', issuer: 'google', date: 'Jul 2025', pdf: 'MLEnterprise_ML.pdf' },
  { title: 'Feature Engineering', issuer: 'google', date: 'Jul 2025', pdf: 'FeatureEngineering_ML.pdf' },
  { title: 'Build, Train and Deploy ML Models with Keras', issuer: 'google', date: 'Jun 2025', pdf: 'BuildTrainDeploy_ML.pdf' },
  { title: 'Intro to AI and Machine Learning on Google Cloud', issuer: 'google', date: 'May 2025', pdf: 'Intro_ML.pdf' },
  { title: 'Scrum Master Certification (Specialization)', issuer: 'learnquest', date: 'Abr 2025', pdf: 'ScrumMasterCertification.pdf' },
  { title: 'Scrum: Scaling Agile and Team-of-Teams', issuer: 'learnquest', date: 'Abr 2025', pdf: 'SCRUM_TeamOFTeams.pdf' },
  { title: 'Scrum Master Certification: Scrum Methodologies', issuer: 'learnquest', date: 'Abr 2025', pdf: 'SCRUM_Methodologies.pdf' },
  { title: 'Introduction to Scrum Master Training', issuer: 'learnquest', date: 'Abr 2025', pdf: 'Intro_SCRUMAgile.pdf' },
  { title: 'Writing and Editing: Drafting', issuer: 'umich', date: 'Oct 2024', pdf: 'Drafting_Certificate.pdf' },
  { title: 'Writing and Editing: Structure and Organization', issuer: 'umich', date: 'Sep 2024', pdf: 'StructureAndOrganization_Certificate.pdf' },
  { title: 'HTML, CSS, and JavaScript for Web Developers', issuer: 'jhu', date: 'Sep 2024', pdf: 'HTML_CSS_JavaScript_ForWebDevelopers.pdf' },
  { title: 'Writing and Editing: Revising', issuer: 'umich', date: 'Ago 2024', pdf: 'Revising_Certificate.pdf' },
  { title: 'Writing and Editing: Word Choice and Word Order', issuer: 'umich', date: 'Ago 2024', pdf: 'WordChoiceAndOrder_Certificate.pdf' },
  { title: 'Cloud Security Basics', issuer: 'umn', date: 'Nov 2023', pdf: 'CloudSecurityBasics.pdf' },
  { title: 'Introducción a la programación en Python I', issuer: 'puc', date: 'Oct 2023', pdf: 'IntrPythonI.pdf' },
  { title: 'Introducción al desarrollo web', issuer: 'uniandes', date: 'Oct 2023', pdf: 'IntroDesarrolloWeb.pdf' },
];
