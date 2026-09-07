import React, { useState } from 'react';
import axios from 'axios';
import BASE_URL from '../auth/baseURL';
import { TeamChatContext } from './TeamChatContext';

export const TeamChatProvider = ({ children }) => {
  const [activeTeamId, setActiveTeamId] = useState(null);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [activeView, setActiveView] = useState('chat'); // 'chat' or 'announcements'
  const [teamWorkspace, setTeamWorkspace] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchWorkspace = async (teamId) => {
    try {
      setLoading(true);
      const res = await axios.get(`${BASE_URL}/teams/${teamId}/workspace`, {
        withCredentials: true
      });
      setTeamWorkspace(res.data);
      return res.data;
    } catch (err) {
      console.error("Failed to load team workspace:", err);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const setActiveTeam = async (teamId, initialConversationId = null) => {
    if (!teamId) {
      exitTeamMode();
      return;
    }
    setActiveTeamId(teamId);
    setActiveView('chat');
    const workspace = await fetchWorkspace(teamId);
    if (initialConversationId) {
      setActiveConversationId(initialConversationId);
    } else if (workspace && workspace.generalConversationId) {
      setActiveConversationId(workspace.generalConversationId);
    }
  };

  const refreshWorkspace = async () => {
    if (activeTeamId) {
      await fetchWorkspace(activeTeamId);
    }
  };

  const setActiveConversation = (convoId) => {
    setActiveConversationId(convoId);
    setActiveView('chat');
  };

  const exitTeamMode = () => {
    setActiveTeamId(null);
    setActiveConversationId(null);
    setTeamWorkspace(null);
    setActiveView('chat');
  };

  return (
    <TeamChatContext.Provider
      value={{
        activeTeamId,
        activeConversationId,
        teamWorkspace,
        loading,
        activeView,
        setActiveView,
        setActiveTeam,
        setActiveConversation,
        exitTeamMode,
        refreshWorkspace,
        setTeamWorkspace
      }}
    >
      {children}
    </TeamChatContext.Provider>
  );
};

export default TeamChatProvider;
