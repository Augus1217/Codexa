import React from 'react';
import AnnouncementItem from './AnnouncementItem';

const AnnouncementFeed = ({ announcements, loading, teamId, onAnnouncementUpdated }) => {
  if (loading && announcements.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <span className="loading loading-spinner loading-lg text-theme-text-disabled"></span>
      </div>
    );
  }

  if (announcements.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-theme-text-disabled">
        <svg className="w-24 h-24 mb-4 opacity-20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="4" y="6" width="16" height="12" rx="2" fill="currentColor" />
          <path d="M4 9L11.1056 12.5528C11.6686 12.8343 12.3314 12.8343 12.8944 12.5528L20 9" stroke="#000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <p className="text-sm font-semibold text-theme-text-muted">No announcements yet</p>
        <p className="text-xs mt-1">When leadership posts an update, it will appear here.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto scrollbar-none p-4 md:p-6 lg:p-8 space-y-6 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
      {announcements.map((ann) => (
        <AnnouncementItem 
          key={ann._id} 
          announcement={ann} 
          teamId={teamId}
          onUpdated={onAnnouncementUpdated}
        />
      ))}
    </div>
  );
};

export default AnnouncementFeed;
