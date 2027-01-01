import React from 'react';

export const SECTIONS = [
  { id: 'hero', number: '00', label: 'PROLOGUE' },
  { id: 'the-question', number: '01', label: 'THE QUESTION' },
  { id: 'the-beginning', number: '02', label: 'THE GENESIS' },
  { id: 'done-pause', number: '03', label: 'DONE?' },
  { id: 'git-connection', number: '04', label: 'GIT GRAPH' },
  { id: 'commit-stream', number: '05', label: 'THE CODE SPEAKS' },
  { id: 'shastra', number: '06', label: 'SHASTRA' },
  { id: 'ground-truth-engine', number: '07', label: 'GROUND TRUTH' },
  { id: 'ecosystem-future', number: '08', label: 'HORIZON' },
  { id: 'closing', number: '09', label: 'EPILOGUE' }
];

const StoryTimelineNav = ({ activeSection, onSelectSection }) => {
  return (
    <>
      {/* Desktop Minimal Film Chapter Index */}
      <nav
        aria-label="Story chapters"
        className="hidden xl:flex fixed right-10 top-1/2 -translate-y-1/2 z-40 flex-col gap-5 select-none"
      >
        {SECTIONS.map((sec) => {
          const isActive = activeSection === sec.id;
          return (
            <button
              key={sec.id}
              onClick={() => onSelectSection(sec.id)}
              className="group flex items-center gap-3 text-left transition-all duration-300 outline-none"
            >
              <span
                className={`text-xs font-mono transition-all duration-300 ${
                  isActive
                    ? 'text-[#3291FF] font-bold scale-125 translate-x-[-2px]'
                    : 'text-zinc-600 group-hover:text-theme-text-muted'
                }`}
              >
                {sec.number}
              </span>
              <div className="flex items-center gap-2">
                <div
                  className={`h-[1px] transition-all duration-300 ${
                    isActive
                      ? 'w-6 bg-[#0070F3] shadow-[0_0_8px_rgba(6,182,212,0.8)]'
                      : 'w-2 bg-theme-bg-overlay group-hover:w-4 group-hover:bg-zinc-600'
                  }`}
                />
                <span
                  className={`text-[10px] font-mono tracking-widest uppercase transition-all duration-300 opacity-0 group-hover:opacity-100 ${
                    isActive ? 'opacity-100 text-theme-text-secondary font-medium' : 'text-theme-text-disabled'
                  }`}
                >
                  {sec.label}
                </span>
              </div>
            </button>
          );
        })}
      </nav>

      {/* Mobile Minimal Chapter Indicator */}
      <div className="xl:hidden sticky top-0 z-40 bg-theme-bg-primary/90 backdrop-blur-lg py-2.5 px-4 flex items-center gap-4 overflow-x-auto custom-scrollbar border-b border-white/[0.04]">
        {SECTIONS.map((sec) => {
          const isActive = activeSection === sec.id;
          return (
            <button
              key={sec.id}
              onClick={() => onSelectSection(sec.id)}
              className={`shrink-0 text-[11px] font-mono tracking-wider uppercase transition-colors ${
                isActive ? 'text-[#3291FF] font-bold' : 'text-zinc-600 hover:text-theme-text-muted'
              }`}
            >
              {sec.number} {sec.label}
            </button>
          );
        })}
      </div>
    </>
  );
};

export default StoryTimelineNav;
