import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { UpdateMedia } from './UpdateMedia';

export const UpdateCard = ({ update, isDetail = false, isTimelineMode = false, alignment = 'left' }) => {
  const isToday = update.featured;

  // We are handling "TODAY" presentation specifically
  const displayDate = isToday ? 'AUG 31, 2026 · TODAY' : new Date(update.date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }).toUpperCase();

  // If it's the culmination milestone, it gets a distinct visual treatment
  if (isToday && isTimelineMode) {
    return (
      <article className="relative bg-[#0A0A0A] border-2 border-white/20 rounded-2xl p-6 md:p-10 shadow-[0_0_40px_rgba(255,255,255,0.05)] transition-colors duration-300 w-full text-left">
        <div className="flex flex-col mb-6">
          <span className="text-white font-bold text-sm tracking-widest uppercase mb-2">
            {displayDate}
          </span>
          <span className="text-gray-400 text-xs font-semibold tracking-wider uppercase">
            {update.label}
          </span>
        </div>

        <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4 tracking-tight leading-tight">
          {update.title}
        </h2>
        
        <div className="relative z-10 mb-6">
          <UpdateMedia media={update.media} />
        </div>

        <p className="text-gray-300 text-lg md:text-xl font-medium leading-relaxed mb-4">
          {update.summary}
        </p>

        {update.description && (
          <div className="text-gray-400 text-base leading-relaxed space-y-4">
            <p>{update.description}</p>
          </div>
        )}
      </article>
    );
  }

  return (
    <article className="relative bg-[#0A0A0A] border border-gray-800 rounded-2xl p-5 md:p-8 hover:border-gray-700 transition-colors duration-300 w-full text-left">
      
      {/* Header Info */}
      <div className="flex flex-col mb-5">
        <time className="text-gray-500 font-bold text-sm tracking-widest uppercase mb-1">
          {displayDate}
        </time>
        <span className="text-gray-400 text-xs font-semibold tracking-wider uppercase">
          {update.label}
        </span>
      </div>

      {/* Content */}
      <h2 className="text-2xl font-bold text-white mb-4 tracking-tight">
        {update.title}
      </h2>

      {/* Media Gallery */}
      <div className="relative z-10 mb-5">
        <UpdateMedia media={update.media} />
      </div>

      <p className="text-gray-300 text-base md:text-lg leading-relaxed mb-4">
        {update.summary}
      </p>

      {/* Extended Description for Detail View or Timeline Mode */}
      {(isDetail || isTimelineMode) && update.description && (
        <div className="text-gray-400 text-base leading-relaxed space-y-4 mt-2">
          <p>{update.description}</p>
        </div>
      )}

      {/* Footer / Read More (Only if NOT in timeline mode and NOT detail view) */}
      {!isTimelineMode && !isDetail && update.description && (
        <div className="flex items-center justify-end mt-6 pt-6 border-t border-gray-800/60 relative z-10">
          <Link
            to={`/new-updates/${update.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:text-gray-300 transition-colors"
          >
            Read update <ArrowRight size={16} />
          </Link>
        </div>
      )}
    </article>
  );
};
