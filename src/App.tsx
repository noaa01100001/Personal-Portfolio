import React, { useCallback, useEffect, useState } from 'react';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext';
import { GalleryScene } from './gallery/GalleryScene';
import { GalleryOverlay } from './gallery/GalleryOverlay';
import { nav } from './gallery/nav';
import { AboutSection } from './components/AboutSection';
import { SkillsSection } from './components/SkillsSection';
import { ExperienceSection } from './components/ExperienceSection';
import { ProfilesSection } from './components/ProfilesSection';
import { ProjectModal } from './components/ProjectModal';
import { ResumeModal } from './components/ResumeModal';
import { CustomizerModal } from './components/CustomizerModal';
import { X } from 'lucide-react';

const GalleryApp: React.FC = () => {
  const { data, language, setLanguage, setSelectedProject, selectedProject, isResumeOpen, setIsResumeOpen, isCustomizerOpen, toastMessage } = usePortfolio();
  const [active, setActive] = useState(-1);
  const [progress, setProgress] = useState(0);
  const [infoOpen, setInfoOpen] = useState(false);

  const onActive = useCallback((i: number, p: number) => {
    setActive(i);
    setProgress(p);
  }, []);

  // Bloquea el recorrido mientras hay un panel abierto
  useEffect(() => {
    nav.locked = infoOpen || !!selectedProject || isResumeOpen || isCustomizerOpen;
  }, [infoOpen, selectedProject, isResumeOpen, isCustomizerOpen]);

  return (
    <div className="dark bg-[#efe6d8] text-[#2a1d16] min-h-screen overflow-hidden">
      <GalleryScene projects={data.projects} skills={data.skillCategories} onSelect={setSelectedProject} onActive={onActive} />
      <GalleryOverlay
        name={data.profile.name}
        role={data.profile.role}
        email={data.profile.email}
        projects={data.projects}
        skills={data.skillCategories}
        active={active}
        progress={progress}
        language={language}
        setLanguage={setLanguage}
        onInfo={() => setInfoOpen(true)}
        onResume={() => setIsResumeOpen(true)}
        onOpen={setSelectedProject}
      />

      {infoOpen && (
        <div className="fixed inset-0 z-40 text-[#FAFAFA] bg-[#050505]/95 backdrop-blur-md overflow-y-auto">
          <button
            onClick={() => setInfoOpen(false)}
            className="fixed top-5 right-5 md:top-8 md:right-8 z-50 p-2 border border-white/30 hover:bg-white hover:text-black transition-colors"
            aria-label="Cerrar"
          >
            <X size={18} />
          </button>
          <AboutSection />
          <SkillsSection />
          <ExperienceSection />
          <ProfilesSection />
        </div>
      )}

      <ProjectModal />
      <ResumeModal />
      <CustomizerModal />
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-[60] px-4 py-3 bg-[#111] border border-white/20 text-xs font-mono">{toastMessage}</div>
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
