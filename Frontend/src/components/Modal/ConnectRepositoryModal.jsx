import React from 'react';
import { Modal } from './Modal';
import { Github, AlertTriangle, Link2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ConnectRepositoryModal = ({ isOpen, onClose, teamId, projectId, title = "Repository Connection Required", description = "To unlock this feature, please connect a GitHub repository to your project." }) => {
  const navigate = useNavigate();

  const handleConnect = () => {
    onClose();
    // Navigate to project settings where they can link repo
    navigate(`/teams/${teamId}/projects/${projectId}?tab=settings`);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md">
      <div className="p-6 md:p-8 flex flex-col items-center text-center">
        <div className="w-16 h-16 rounded-full bg-theme-bg-secondary border border-theme-border-primary/10 flex items-center justify-center mb-6 shadow-inner relative">
          <Github className="w-8 h-8 text-theme-text-primary" />
          <div className="absolute -bottom-1 -right-1 bg-amber-500/20 text-amber-500 p-1 rounded-full border border-amber-500/20">
            <AlertTriangle className="w-3.5 h-3.5" />
          </div>
        </div>
        
        <h2 className="text-xl font-bold text-theme-text-primary mb-3">
          {title}
        </h2>
        
        <p className="text-sm text-theme-text-muted mb-8 leading-relaxed max-w-sm">
          {description}
        </p>
        
        <div className="flex flex-col w-full gap-3">
          <button
            onClick={handleConnect}
            className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-theme-text-primary text-theme-bg-primary font-bold rounded-xl hover:opacity-90 transition-colors shadow-lg active:scale-95"
          >
            <Link2 className="w-4 h-4" />
            Connect GitHub Repository
          </button>
          
          <button
            onClick={onClose}
            className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-transparent text-theme-text-secondary font-semibold rounded-xl hover:bg-theme-bg-tertiary transition-colors border border-theme-border-primary/10"
          >
            Cancel
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ConnectRepositoryModal;
