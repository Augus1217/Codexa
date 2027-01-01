import React, { useState, useEffect } from 'react';
import StoryTimelineNav, { SECTIONS } from './AboutUs/StoryTimelineNav';
import AboutHero from './AboutUs/AboutHero';
import TheQuestionSection from './AboutUs/TheQuestionSection';
import TheBeginningSection from './AboutUs/TheBeginningSection';
import FirstVersionSection from './AboutUs/FirstVersionSection';
import GitConnectionSection from './AboutUs/GitConnectionSection';
import CommitStreamSection from './AboutUs/CommitStreamSection';
import ShastraIntelligenceSection from './AboutUs/ShastraIntelligenceSection';
import GroundTruthEngineSection from './AboutUs/GroundTruthEngineSection';
import TodayAndBeyondSection from './AboutUs/TodayAndBeyondSection';
import ClosingConvergenceSection from './AboutUs/ClosingConvergenceSection';

const AboutUs = () => {
  const [activeSection, setActiveSection] = useState('hero');

  useEffect(() => {
    // 1. Setup IntersectionObserver for smooth entry detection
    const handleIntersect = (entries) => {
      const intersecting = entries.filter(e => e.isIntersecting);
      if (intersecting.length > 0) {
        intersecting.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        setActiveSection(intersecting[0].target.id);
      }
    };

    const observer = new IntersectionObserver(handleIntersect, {
      root: null,
      rootMargin: '-10% 0px -45% 0px',
      threshold: [0.1, 0.3, 0.6]
    });

    SECTIONS.forEach(s => {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    });

    // 2. Setup continuous scroll listener on the scroll container (<main> or window)
    const updateActiveByPosition = () => {
      const targetMid = window.innerHeight * 0.38;
      for (let i = SECTIONS.length - 1; i >= 0; i--) {
        const el = document.getElementById(SECTIONS[i].id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= targetMid) {
            setActiveSection(SECTIONS[i].id);
            break;
          }
        }
      }
    };

    const scrollContainer = document.querySelector('main') || window;
    scrollContainer.addEventListener('scroll', updateActiveByPosition, { passive: true });
    window.addEventListener('scroll', updateActiveByPosition, { passive: true });

    // Initial check
    updateActiveByPosition();

    return () => {
      observer.disconnect();
      scrollContainer.removeEventListener('scroll', updateActiveByPosition);
      window.removeEventListener('scroll', updateActiveByPosition);
    };
  }, []);

  const handleSelectSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveSection(sectionId);
    }
  };

  return (
    <div className="relative min-h-screen w-[95%] mx-auto bg-theme-bg-primary text-theme-text-primary font-sans overflow-x-hidden selection:bg-[#0070F3]/20 selection:text-[#3291FF]">
      {/* Film Chapter Milestone Navigator */}
      <StoryTimelineNav activeSection={activeSection} onSelectSection={handleSelectSection} />

      {/* Main Story Journey Canvas */}
      <div className="w-full relative">
        <AboutHero />
        <TheQuestionSection />
        <TheBeginningSection />
        <FirstVersionSection />
        <GitConnectionSection />
        <CommitStreamSection />
        <ShastraIntelligenceSection />
        <GroundTruthEngineSection />
        <TodayAndBeyondSection />
        <ClosingConvergenceSection />
      </div>
    </div>
  );
};

export default AboutUs;