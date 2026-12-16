import React, { useEffect, useState } from 'react';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext';
import { GalleryScene } from './gallery/GalleryScene';
import { GalleryOverlay } from './gallery/GalleryOverlay';
import { GS } from './gallery/strings';
import { cam, subscribe, goPlan, goRoom } from './gallery/nav';
import { ProjectModal } from './components/ProjectModal';
import { ResumeModal } from './components/ResumeModal';
import { CustomizerModal } from './components/CustomizerModal';

const GalleryApp: React.FC = () => {
  const { data, language, setLanguage, setSelectedProject, selectedProject, isResumeOpen, setIsResumeOpen, isCustomizerOpen, toastMessage } = usePortfolio();
  const [view, setView] = useState(cam.view);
  const strings = GS[language];

  useEffect(() => subscribe(setView), []);

  // Bloquea la cámara mientras hay un modal abierto
  useEffect(() => {
    cam.locked = !!selectedProject || isResumeOpen || isCustomizerOpen;
  }, [selectedProject, isResumeOpen, isCustomizerOpen]);

  // Atajos: Esc / P = plano general, 1-4 = salas
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (cam.locked) return;
      if (e.key === 'Escape' || e.key.toLowerCase() === 'p') goPlan();
      if (['1', '2', '3', '4'].includes(e.key)) goRoom(Number(e.key) - 1);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);

  return (
    <div className="bg-[#150809] min-h-screen overflow-hidden">
      <GalleryScene data={data} strings={strings} onSelect={setSelectedProject} />
      <GalleryOverlay
        name={data.profile.name}
        role={data.profile.role}
        view={view}
        strings={strings}
        language={language}
        setLanguage={setLanguage}
        onResume={() => setIsResumeOpen(true)}
      />
      <ProjectModal />
      <ResumeModal />
      <CustomizerModal />
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-[60] px-4 py-3 bg-[#111] border border-white/20 text-xs font-mono text-white">{toastMessage}</div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <PortfolioProvider>
      <GalleryApp />
    </PortfolioProvider>
  );
}
