import React from 'react';
import { Plus } from 'lucide-react';

const GroupsSection = ({ environment, teamId, projectId, hasWriteAccess }) => {
    // For now, this is a placeholder UI since the requirement is to replicate the UI structure.
    return (
        <div className="border border-theme-border-primary/10 rounded-lg overflow-hidden bg-theme-bg-primary">
            <div className="p-6">
                <h2 className="text-lg font-semibold text-theme-text-primary mb-1">Linked Environment Groups</h2>
                <p className="text-sm text-theme-text-muted max-w-3xl mb-8">
                    Environment groups are collections of environment variables and secret files that you can share across multiple services.
                </p>
                
                <p className="text-sm text-theme-text-muted mb-6">
                    No environment groups available to link.
                </p>
                
                {hasWriteAccess && (
                    <button className="flex items-center gap-2 px-4 py-1.5 text-sm font-medium border border-theme-border-primary/10 rounded hover:bg-theme-border-primary/5 transition-colors">
                        <Plus className="w-4 h-4" /> New Environment Group
                    </button>
                )}
            </div>
        </div>
    );
};

export default GroupsSection;
