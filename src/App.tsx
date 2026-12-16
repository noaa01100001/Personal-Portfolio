import React from 'react';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext';
import { Site } from './site/Site';
import { ProjectModal } from './components/ProjectModal';
import { ResumeModal } from './components/ResumeModal';
import { CustomizerModal } from './components/CustomizerModal';

const AppContent: React.FC = () => {
  const { toastMessage } = usePortfolio();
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
