import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const FirstVersionSection = () => {
  const [isActuallyDone, setIsActuallyDone] = useState(false);

  return (
    <section id="done-pause" className="py-36 px-4 w-full text-center relative select-none">
      {/* Background Section Index Number */}
      <div className="absolute top-10 right-8 text-[120px] font-black text-theme-text-primary/[0.02] font-mono select-none pointer-events-none">
        03
      </div>

      {/* Atmospheric Focus Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyan-500/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="text-xs font-mono text-theme-text-disabled uppercase tracking-[0.3em] mb-8">
        THE CRITICAL TURNING POINT
      </div>

      {/* The Signature Typographic Pause */}
      <div
        onClick={() => setIsActuallyDone(!isActuallyDone)}
        className="cursor-pointer my-12 group inline-block"
      >
        <AnimatePresence mode="wait">
          {!isActuallyDone ? (
            <motion.h2
              key="done"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="text-6xl sm:text-8xl lg:text-9xl font-black text-rose-300 tracking-tighter"
            >
              DONE<span className="text-zinc-600">?</span>
            </motion.h2>
          ) : (
            <motion.h2
              key="actually"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="text-6xl sm:text-8xl lg:text-9xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 to-cyan-300 tracking-tighter"
            >
              ACTUALLY DONE.
            </motion.h2>
          )}
        </AnimatePresence>

        <div className="text-[11px] font-mono text-zinc-600 mt-4 tracking-widest uppercase group-hover:text-theme-text-muted transition-colors">
          Click to reveal the difference ➔
        </div>
      </div>

      <p className="text-xl sm:text-3xl font-light text-theme-text-secondary max-w-2xl mx-auto leading-relaxed mt-8">
        Can we trust the status of an issue just because someone marked it <span className="text-theme-text-primary font-medium">Done</span>?
      </p>

      <p className="text-sm font-mono text-theme-text-disabled max-w-xl mx-auto mt-6">
        An issue claiming to be completed must be evaluated against the verifiable changes made in the repository.
      </p>
    </section>
  );
};

export default FirstVersionSection;
