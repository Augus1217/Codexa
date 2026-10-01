import React from 'react';
import { motion } from 'framer-motion';

const commits = [
  { time: "10:42 PM", author: "ankit", msg: "feat: implement authentication & refresh token rotation", diff: "+183 -41" },
  { time: "09:18 PM", author: "rahul", msg: "fix: token validation & blacklist verification", diff: "+31 -12" },
  { time: "07:51 PM", author: "priya", msg: "refactor: auth middleware & secure cookie options", diff: "+92 -38" }
];

const CommitStreamSection = () => {
  return (
    <section id="commit-stream" className="py-32 px-4 w-full relative">
      {/* Background Section Index Number */}
      <div className="absolute top-10 right-8 text-[120px] font-black text-theme-text-primary/[0.02] font-mono select-none pointer-events-none">
        05
      </div>

      <div className="text-xs font-mono text-theme-text-disabled uppercase tracking-[0.3em] mb-4">
        EVIDENCE IN MOTION
      </div>

      <h2 className="text-4xl sm:text-6xl font-black text-theme-text-primary tracking-tight leading-tight max-w-4xl mb-8">
        The Code Starts Speaking.
      </h2>

      <p className="text-lg sm:text-xl text-theme-text-muted max-w-3xl leading-relaxed font-light mb-16">
        The project is no longer isolated from the codebase. Teams can see who made a commit, when it was pushed, and what changed in real time.
      </p>

      {/* Floating Code Diff Fragment (Natural, Borderless) */}
      <div className="my-12 max-w-2xl mx-auto bg-gradient-to-b from-white/[0.03] to-transparent p-6 sm:p-8 rounded-2xl backdrop-blur-md font-mono text-xs sm:text-sm select-none">
        <div className="flex items-center justify-between text-xs text-theme-text-disabled pb-4 mb-4 border-b border-white/[0.04]">
          <span className="text-cyan-400">authController.js</span>
          <span>commit a82f91 • 17 files • +421 -182</span>
        </div>

        <div className="space-y-1.5 leading-relaxed text-theme-text-secondary">
          <div className="text-emerald-400/90">+ export function authenticateUser(token) &#123;</div>
          <div className="text-emerald-400/90">+   const user = validateToken(token);</div>
          <div className="text-emerald-400/90">+   return createSession(user);</div>
          <div className="text-emerald-400/90">+ &#125;</div>
        </div>
      </div>

      {/* Streamlined Commit Activity Flow */}
      <div className="space-y-6 max-w-xl mx-auto font-mono text-xs my-16">
        {commits.map((c) => (
          <div key={c.time} className="flex items-center justify-between gap-4 text-theme-text-muted group hover:text-theme-text-primary transition-colors">
            <div className="flex items-center gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-zinc-600 group-hover:bg-cyan-400 group-hover:shadow-[0_0_8px_rgba(6,182,212,0.8)] transition-all" />
              <span className="text-theme-text-disabled">{c.time}</span>
              <span className="text-theme-text-secondary font-bold">{c.author}</span>
            </div>
            <div className="truncate text-theme-text-muted text-right">{c.msg}</div>
            <span className="text-emerald-400 shrink-0">{c.diff}</span>
          </div>
        ))}
      </div>

      <div className="text-center max-w-xl mx-auto">
        <p className="text-base sm:text-lg font-medium text-theme-text-secondary">
          Engineering status should be backed by engineering evidence.
        </p>
      </div>
    </section>
  );
};

export default CommitStreamSection;
