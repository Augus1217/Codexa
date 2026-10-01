import React, { useState, useEffect } from 'react';
import { useTeamChat } from '../TeamChatContext';
import { useSelector } from 'react-redux';
import axios from 'axios';
import BASE_URL from '../../auth/baseURL';
import { useSocket } from '../../../socket/SocketContext';
import AnnouncementFilter from './AnnouncementFilter';
import AnnouncementFeed from './AnnouncementFeed';
import AnnouncementComposer from './AnnouncementComposer';
import { Plus } from 'lucide-react';

const AnnouncementsHub = () => {
  const { teamWorkspace } = useTeamChat();
  const socketRef = useSocket();
  const loggedUser = useSelector(store => store.user?.user?.DATA);
  const teamId = teamWorkspace?.team?._id;

  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // scope: 'ALL' | 'TEAM' | 'PROJECT'
  const [activeScope, setActiveScope] = useState('ALL');
  // if scope is PROJECT, which project?
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  
  const [isComposerOpen, setIsComposerOpen] = useState(false);

  const isLeaderOrAdmin = React.useMemo(() => {
    if (!teamWorkspace || !loggedUser) return false;
    const member = teamWorkspace.members.find(m => String(m._id) === String(loggedUser._id));
    return member?.role === 'leader' || member?.role === 'admin';
  }, [teamWorkspace, loggedUser]);

  const fetchAnnouncements = async () => {
    if (!teamId) return;
    try {
      setLoading(true);
      let query = `?scope=${activeScope}`;
      if (activeScope === 'PROJECT' && selectedProjectId) {
        query += `&projectId=${selectedProjectId}`;
      }
      
      const res = await axios.get(`${BASE_URL}/teams/${teamId}/announcements${query}`, {
        withCredentials: true
      });
      if (res.data.success) {
        setAnnouncements(res.data.announcements);
      }
    } catch (error) {
      console.error("Error fetching announcements:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, [teamId, activeScope, selectedProjectId]);

  useEffect(() => {
    if (!socketRef || !socketRef.current || !teamId) return;

    const handleSocketMessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'team:announcement:created' && String(data.teamId) === String(teamId)) {
          // If the new announcement matches the current filter, add it
          const ann = data.payload;
          if (activeScope === 'ALL') {
             setAnnouncements(prev => [ann, ...prev]);
          } else if (activeScope === 'TEAM' && ann.scope === 'TEAM') {
             setAnnouncements(prev => [ann, ...prev]);
          } else if (activeScope === 'PROJECT' && ann.scope === 'PROJECT' && String(ann.projectId?._id || ann.projectId) === String(selectedProjectId)) {
             setAnnouncements(prev => [ann, ...prev]);
          }
        }
      } catch (err) {
        console.error("Error parsing websocket message for announcements", err);
      }
    };

    socketRef.current.addEventListener("message", handleSocketMessage);
    return () => {
      if (socketRef.current) {
        socketRef.current.removeEventListener("message", handleSocketMessage);
      }
    };
  }, [socketRef, teamId, activeScope, selectedProjectId]);

  return (
    <div className="flex flex-col w-full h-full text-theme-text-primary bg-theme-bg-primary/40 rounded-2xl relative overflow-hidden">
      {/* Header */}
      <div className="h-16 px-6 border-b border-white/5 flex items-center justify-between shrink-0 bg-[#0a0a0a]">
        <div>
          <h2 className="text-lg font-bold font-poppins">Announcements Hub</h2>
          <p className="text-[10px] text-theme-text-disabled font-medium">Important updates from your team and projects.</p>
        </div>
        {isLeaderOrAdmin && (
          <button
            onClick={() => setIsComposerOpen(true)}
            className="flex items-center gap-2 bg-white text-black hover:bg-zinc-200 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-md"
          >
            <Plus className="w-4 h-4" />
            Create
          </button>
        )}
      </div>

      {/* Main Layout: Filters on left (desktop), feed on right */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden bg-theme-bg-primary">
        {/* Left Sidebar (Filters) */}
        <div className="w-full md:w-64 border-r border-white/5 bg-[#0a0a0a] shrink-0 overflow-y-auto scrollbar-none p-4">
           <AnnouncementFilter 
             teamWorkspace={teamWorkspace}
             activeScope={activeScope}
             setActiveScope={setActiveScope}
             selectedProjectId={selectedProjectId}
             setSelectedProjectId={setSelectedProjectId}
           />
        </div>

        {/* Right Area (Feed) */}
        <div className="flex-1 bg-transparent overflow-hidden flex flex-col relative">
           <AnnouncementFeed 
             announcements={announcements} 
             loading={loading}
             teamId={teamId}
             onAnnouncementUpdated={fetchAnnouncements}
           />
        </div>
      </div>

      {isComposerOpen && (
        <AnnouncementComposer 
          isOpen={isComposerOpen}
          onClose={() => setIsComposerOpen(false)}
          teamWorkspace={teamWorkspace}
          onSuccess={fetchAnnouncements}
        />
      )}
    </div>
  );
};

export default AnnouncementsHub;
