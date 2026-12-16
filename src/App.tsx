import React from 'react';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext';
import { Museum } from './museum/Museum';
import { ProjectModal } from './components/ProjectModal';
import { ResumeModal } from './components/ResumeModal';
import { CustomizerModal } from './components/CustomizerModal';

const AppContent: React.FC = () => {
  const { toastMessage } = usePortfolio();
  return (
    <div className="min-h-screen bg-[#f0a98f] text-[#1b1410]">
      <Museum />
      <ProjectModal />
      <ResumeModal />
      <CustomizerModal />
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-[60] px-4 py-3 bg-[#fbe9d6] border-2 border-[#1b1410] text-xs font-mono text-[#1b1410] shadow-[4px_4px_0_rgba(27,20,16,0.3)]">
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
