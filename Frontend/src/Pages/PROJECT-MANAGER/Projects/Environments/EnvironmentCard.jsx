import React from 'react';
import { motion } from 'framer-motion';
import { Server, Users, Key, ArrowRight, Shield, Database, Lock } from 'lucide-react';
import { writingToPlainText } from '../../../../components/WritingBench';

const formatDistanceToNow = (date) => {
    const seconds = Math.floor((new Date() - date) / 1000);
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

const EnvironmentCard = ({ environment, onClick }) => {
    // Styling based on environment type
    const getTypeStyles = (type) => {
        switch (type) {
            case 'production':
                return {
                    color: 'text-rose-400',
                    bg: 'bg-rose-500/10',
                    border: 'border-rose-500/20',
                    glow: 'shadow-[0_0_30px_rgba(244,63,94,0.1)] hover:shadow-[0_0_40px_rgba(244,63,94,0.2)]',
                    gradient: 'from-rose-500/5 to-transparent'
                };
            case 'staging':
                return {
                    color: 'text-amber-400',
                    bg: 'bg-amber-500/10',
                    border: 'border-amber-500/20',
                    glow: 'shadow-[0_0_30px_rgba(245,158,11,0.05)] hover:shadow-[0_0_40px_rgba(245,158,11,0.1)]',
                    gradient: 'from-amber-500/5 to-transparent'
                };
            default:
                return {
                    color: 'text-emerald-400',
                    bg: 'bg-emerald-500/10',
                    border: 'border-emerald-500/20',
                    glow: 'shadow-[0_0_30px_rgba(16,185,129,0.05)] hover:shadow-[0_0_40px_rgba(16,185,129,0.1)]',
                    gradient: 'from-emerald-500/5 to-transparent'
                };
        }
    };

    const styles = getTypeStyles(environment.type);
    
    // Check if user has read permission
    const hasReadAccess = environment.userPermissions?.includes('ENV_READ') || 
                          environment.userPermissions?.includes('ENV_WRITE');

    return (
        <motion.div 
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.98 }}
            onClick={hasReadAccess ? onClick : undefined}
            className={`
                relative overflow-hidden rounded-3xl border border-theme-border-primary/10 bg-[#0d0d0d] 
                transition-all duration-300 cursor-pointer group
                ${styles.glow}
                ${!hasReadAccess ? 'opacity-70 grayscale-[30%] cursor-not-allowed' : ''}
            `}
        >
            {/* Background Gradient */}
            <div className={`absolute inset-0 bg-gradient-to-br ${styles.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
            
            <div className="p-6 relative z-10">
                <div className="flex justify-between items-start mb-6">
                    <div className={`w-12 h-12 rounded-2xl ${styles.bg} ${styles.border} border flex items-center justify-center ${styles.color}`}>
                        {environment.type === 'production' ? <Shield className="w-6 h-6" /> : <Server className="w-6 h-6" />}
                    </div>
                    
                    <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${styles.bg} ${styles.color}`}>
                        {environment.type}
                    </div>
                </div>
                
                <h3 className="text-xl font-bold text-theme-text-primary mb-2 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-theme-text-primary group-hover:to-theme-text-muted transition-all duration-300">
                    {environment.name}
                </h3>
                
                <p className="text-sm text-theme-text-disabled line-clamp-2 h-10 mb-6">
                    {writingToPlainText(environment.description) || 'No description provided.'}
                </p>
                
                <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-theme-border-primary/5 rounded-xl p-3 flex flex-col gap-1">
                        <div className="flex items-center gap-1.5 text-theme-text-muted">
                            <Key className="w-3.5 h-3.5" />
                            <span className="text-xs font-semibold">Variables</span>
                        </div>
                        <span className="text-lg font-bold text-theme-text-primary">{environment.secretCount || 0}</span>
                    </div>
                    <div className="bg-theme-border-primary/5 rounded-xl p-3 flex flex-col gap-1">
                        <div className="flex items-center gap-1.5 text-theme-text-muted">
                            <Users className="w-3.5 h-3.5" />
                            <span className="text-xs font-semibold">Members</span>
                        </div>
                        <span className="text-lg font-bold text-theme-text-primary">{environment.memberCount || 0}</span>
                    </div>
                </div>
                
                <div className="flex items-center justify-between pt-4 border-t border-theme-border-primary/10">
                    <span className="text-xs text-theme-text-disabled">
                        Updated {formatDistanceToNow(new Date(environment.updatedAt))}
                    </span>
                    
                    {hasReadAccess ? (
                        <div className="flex items-center gap-1 text-sm font-bold text-theme-text-muted group-hover:text-theme-text-primary transition-colors">
                            Open <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                        </div>
                    ) : (
                        <div className="flex items-center gap-1 text-sm font-bold text-rose-500/80">
                            <Lock className="w-4 h-4" /> No Access
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    );
};

export default EnvironmentCard;
