import React from 'react';
import { Layers, Users, FolderDot } from 'lucide-react';

const AnnouncementFilter = ({ 
  teamWorkspace, 
  activeScope, 
  setActiveScope, 
  selectedProjectId, 
  setSelectedProjectId 
}) => {
  if (!teamWorkspace) return null;
  const projects = teamWorkspace.projects || [];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-600 mb-1 pl-2">Scopes</span>
        
        <button
          onClick={() => {
            setActiveScope('ALL');
            setSelectedProjectId(null);
          }}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all text-left
            ${activeScope === 'ALL' 
              ? 'bg-white/10 text-theme-text-primary font-semibold' 
              : 'text-theme-text-muted hover:text-theme-text-primary hover:bg-theme-border-primary/5'}
          `}
        >
          <Layers className="w-4 h-4 text-theme-text-disabled shrink-0" />
          <span className="truncate">All Announcements</span>
        </button>

        <button
          onClick={() => {
            setActiveScope('TEAM');
            setSelectedProjectId(null);
          }}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all text-left
            ${activeScope === 'TEAM' 
              ? 'bg-white/10 text-theme-text-primary font-semibold' 
              : 'text-theme-text-muted hover:text-theme-text-primary hover:bg-theme-border-primary/5'}
          `}
        >
          <Users className="w-4 h-4 text-theme-text-disabled shrink-0" />
          <span className="truncate">Team Wide</span>
        </button>
      </div>

      {projects.length > 0 && (
        <div className="flex flex-col gap-1 mt-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-600 mb-1 pl-2">Projects</span>
          {projects.map(project => (
            <button
              key={project._id}
              onClick={() => {
                setActiveScope('PROJECT');
                setSelectedProjectId(project._id);
              }}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all text-left
                ${activeScope === 'PROJECT' && selectedProjectId === project._id
                  ? 'bg-white/10 text-theme-text-primary font-semibold' 
                  : 'text-theme-text-muted hover:text-theme-text-primary hover:bg-theme-border-primary/5'}
              `}
            >
              <FolderDot className={`w-4 h-4 shrink-0 ${activeScope === 'PROJECT' && selectedProjectId === project._id ? 'text-theme-text-primary' : 'text-theme-text-disabled'}`} />
              <span className="truncate">{project.title}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default AnnouncementFilter;
