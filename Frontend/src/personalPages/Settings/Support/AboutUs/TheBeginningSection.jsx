import React from 'react';
import { motion } from 'framer-motion';

const entities = ["TEAMS", "PROJECTS", "ISSUES", "FEATURES", "PROBLEMS"];

const TheBeginningSection = () => {
  return (
    <section id="the-beginning" className="py-32 px-4 w-full relative">
      {/* Background Section Index Number */}
      <div className="absolute top-10 right-8 text-[120px] font-black text-theme-text-primary/[0.02] font-mono select-none pointer-events-none">
        02
      </div>

      <div className="text-xs font-mono text-theme-text-disabled uppercase tracking-[0.3em] mb-4">
        THE GENESIS
      </div>

      <h2 className="text-4xl sm:text-6xl font-black text-theme-text-primary tracking-tight leading-tight max-w-4xl mb-8">
        What if project management could understand the code behind the work?
      </h2>

      <p className="text-lg sm:text-xl text-theme-text-muted max-w-3xl leading-relaxed font-light mb-16">
        Traditional tools could tell teams that an issue was marked <strong className="text-theme-text-primary font-medium">Done</strong>, but they had no visibility into whether the underlying feature, bug fix, or architecture had actually been written and committed into the codebase.
      </p>

      {/* Floating Spatial Entity Constellation */}
      <div className="my-16 flex flex-wrap items-center justify-center gap-6 sm:gap-12 select-none">
        {entities.map((item, idx) => (
          <motion.div
            key={item}
            initial={{ opacity: 0.4 }}
            whileHover={{ opacity: 1, scale: 1.05 }}
            className="flex items-center gap-3 font-mono text-xs sm:text-sm tracking-widest text-theme-text-muted hover:text-theme-text-primary transition-all cursor-default"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#0070F3] shadow-[0_0_6px_rgba(6,182,212,0.6)]" />
            <span>{item}</span>
          </motion.div>
        ))}
      </div>

      <div className="text-center max-w-lg mx-auto">
        <p className="text-sm font-mono text-theme-text-disabled">
          The first version united these entities. But one question remained.
        </p>
      </div>
    </section>
  );
};

export default TheBeginningSection;
