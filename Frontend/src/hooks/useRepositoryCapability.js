import { useState, useCallback } from 'react';
import { useSelector } from 'react-redux';

export const useRepositoryCapability = (teamId, projectId) => {
  const [showConnectModal, setShowConnectModal] = useState(false);
  
  const cachedProjects = useSelector(store => store.projects?.teamProjects?.[teamId]);
  const project = cachedProjects?.projects?.find(p => p._id === projectId);
  
  const hasRepository = Boolean(project?.githubRepo);

  const requireRepository = useCallback((callback) => {
    if (hasRepository) {
      if (typeof callback === 'function') {
        callback();
      }
      return true;
    } else {
      setShowConnectModal(true);
      return false;
    }
  }, [hasRepository]);

  const closeModal = useCallback(() => {
    setShowConnectModal(false);
  }, []);

  return {
    hasRepository,
    requireRepository,
    showConnectModal,
    closeModal,
    project
  };
};
