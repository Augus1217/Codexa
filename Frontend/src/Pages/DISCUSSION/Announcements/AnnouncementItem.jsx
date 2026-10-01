import React, { useState } from 'react';
import { Pin, Users, FolderDot, MoreVertical, Trash2 } from 'lucide-react';
import Poll from './Poll';
const timeAgo = (date) => {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + " years ago";
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + " months ago";
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + " days ago";
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + " hours ago";
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + " minutes ago";
  return Math.floor(seconds) + " seconds ago";
};
import { useSelector } from 'react-redux';
import axios from 'axios';
import BASE_URL from '../../auth/baseURL';
import { useTeamChat } from '../TeamChatContext';

const AnnouncementItem = ({ announcement, teamId, onUpdated }) => {
  const loggedUser = useSelector(store => store.user?.user?.DATA);
  const { teamWorkspace } = useTeamChat();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isAuthor = String(announcement.authorId?._id) === String(loggedUser?._id);
  const member = teamWorkspace?.members?.find(m => String(m._id) === String(loggedUser?._id));
  const isLeaderOrAdmin = member?.role === 'leader' || member?.role === 'admin';
  const canModify = isAuthor || isLeaderOrAdmin;

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this announcement?")) return;
    try {
      setIsDeleting(true);
      await axios.delete(`${BASE_URL}/teams/${teamId}/announcements/${announcement._id}`, {
        withCredentials: true
      });
      onUpdated();
    } catch (error) {
      console.error("Failed to delete announcement", error);
    } finally {
      setIsDeleting(false);
      setIsMenuOpen(false);
    }
  };

  return (
    <div className="w-full bg-[#0a0a0a] border border-white/5 rounded-2xl p-5 hover:border-theme-border-primary/10 transition-colors relative group">
      
      {/* Scope Badge & Pinned Indicator */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          {announcement.scope === 'TEAM' ? (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-theme-border-primary/5 border border-white/5 text-[10px] font-bold text-theme-text-secondary uppercase tracking-widest">
              <Users className="w-3 h-3" />
              Team Wide
            </div>
          ) : (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-theme-border-primary/5 border border-white/5 text-[10px] font-bold text-theme-text-secondary uppercase tracking-widest">
              <FolderDot className="w-3 h-3 text-info" />
              {announcement.projectId?.title || 'Project'}
            </div>
          )}
          {announcement.pinned && (
            <div className="flex items-center gap-1 text-[10px] font-bold text-info uppercase tracking-widest">
              <Pin className="w-3 h-3" />
              Pinned
            </div>
          )}
        </div>

        {/* Options Menu */}
        {canModify && (
          <div className="relative">
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-1.5 text-theme-text-disabled hover:text-theme-text-primary hover:bg-white/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
            {isMenuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setIsMenuOpen(false)} />
                <div className="absolute right-0 mt-1 w-32 bg-[#121212] border border-theme-border-primary/10 rounded-xl shadow-xl py-1 z-20">
                  <button
                    onClick={handleDelete}
                    disabled={isDeleting}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-500 hover:bg-theme-border-primary/5 transition-colors font-medium text-left"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {isDeleting ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Author & Meta */}
      <div className="flex items-center gap-3 mb-4">
        <img 
          src={announcement.authorId?.photoUrl?.url || 'https://via.placeholder.com/150'} 
          alt="author" 
          className="w-10 h-10 rounded-full object-cover border border-theme-border-primary/10"
        />
        <div>
          <h4 className="text-sm font-bold text-theme-text-primary">
            {announcement.authorId?.firstName} {announcement.authorId?.lastName}
          </h4>
          <span className="text-[10px] text-theme-text-disabled font-medium">
            {timeAgo(new Date(announcement.publishedAt))}
          </span>
        </div>
      </div>

      {/* Content */}
      <h3 className="text-lg font-black text-theme-text-primary mb-2 leading-tight">
        {announcement.title}
      </h3>
      <div className="text-sm text-theme-text-secondary whitespace-pre-wrap leading-relaxed mb-4">
        {announcement.content}
      </div>

      {/* Attachments */}
      {announcement.attachments && announcement.attachments.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {announcement.attachments.map((file, i) => (
             file.type?.startsWith('image') ? (
                <a key={i} href={file.url} target="_blank" rel="noopener noreferrer" className="block w-full max-w-sm rounded-xl overflow-hidden border border-theme-border-primary/10">
                  <img src={file.url} alt="attachment" className="w-full h-auto object-cover" />
                </a>
             ) : (
                <a key={i} href={file.url} target="_blank" rel="noopener noreferrer" className="px-3 py-2 bg-theme-border-primary/5 hover:bg-white/10 border border-white/5 rounded-lg text-xs font-medium text-theme-text-secondary transition-colors flex items-center gap-2">
                  <FolderDot className="w-4 h-4" />
                  {file.name || 'Download Attachment'}
                </a>
             )
          ))}
        </div>
      )}

      {/* Poll */}
      {announcement.type === 'POLL' && announcement.poll && (
        <div className="mt-4 pt-4 border-t border-white/5">
          <Poll 
            announcementId={announcement._id}
            teamId={teamId}
            poll={announcement.poll}
            pollData={announcement.pollData}
            onVoted={onUpdated}
          />
        </div>
      )}

    </div>
  );
};

export default AnnouncementItem;
