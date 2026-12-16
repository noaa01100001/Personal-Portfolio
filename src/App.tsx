import React from 'react';
import type { Language } from './types';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext';
import { Site } from './site/Site';
import { ProjectModal } from './components/ProjectModal';
import { ResumeModal } from './components/ResumeModal';
import { CustomizerModal } from './components/CustomizerModal';
import { CvDocument } from './components/CvDocument';

// `/?cv=es|en|fr` muestra solo el documento A4 que se convierte en PDF (scripts/build-cv.mjs)
const CvOnly: React.FC<{ lang: Language }> = ({ lang }) => {
  const { setLanguage } = usePortfolio();
  React.useEffect(() => { document.documentElement.dataset.siteTheme = 'light'; setLanguage(lang); }, [lang]);
  return <CvDocument />;
};

const AppContent: React.FC = () => {
  const { toastMessage } = usePortfolio();
  const cv = new URLSearchParams(window.location.search).get('cv');
  if (cv === 'es' || cv === 'en' || cv === 'fr') return <CvOnly lang={cv} />;
  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      <Site />
      <ProjectModal />
      <ResumeModal />
      <CustomizerModal />
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-[60] px-4 py-3 bg-[var(--block)] rounded-full text-xs text-white shadow-xl">
          {toastMessage}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <PortfolioProvider>
      <AppContent />
    </PortfolioProvider>
  );
}
