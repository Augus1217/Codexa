import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useSelector } from 'react-redux';
import { AnimatePresence, motion } from 'framer-motion';
import axios from 'axios';
import BASE_URL from '../../auth/baseURL';
import DeleteConfirmModal from '../DeleteConfirmModal';
import AlertModal from '../AlertModal';
import { WritingBenchField, WritingBenchContent } from '../../../components/WritingBench';

const TeamSettingsPanel = ({ team, myRole, onUpdate, onArchive, onDelete }) => {
    const currentUser = useSelector(store => store.user?.user?.DATA || store.user);
    const savedName = team.name || '';
    const savedDescription = team.description || '';

    const [name, setName] = useState(savedName);
    const [description, setDescription] = useState(savedDescription);
    const [loading, setLoading] = useState(false);
    const [inviteCode, setInviteCode] = useState(team.inviteCode);
    const [pendingRegenerateInvite, setPendingRegenerateInvite] = useState(false);
    const [isRegenerateModalOpen, setIsRegenerateModalOpen] = useState(false);
    const [alertData, setAlertData] = useState(null);

    const isLeader = myRole === 'leader';
    const canManageInvite = isLeader || myRole === 'admin';

    useEffect(() => {
        setName(team.name || '');
        setDescription(team.description || '');
        setInviteCode(team.inviteCode);
        setPendingRegenerateInvite(false);
    }, [team._id, team.name, team.description, team.inviteCode]);

    const nameChanged = name !== savedName;
    const descriptionChanged = description !== savedDescription;
    const hasChanges = isLeader && (nameChanged || descriptionChanged || pendingRegenerateInvite);

    const changedLabels = [
        nameChanged && 'Name',
        descriptionChanged && 'Description',
        pendingRegenerateInvite && 'Invite link',
    ].filter(Boolean);

    const handleCancel = () => {
        setName(savedName);
        setDescription(savedDescription);
        setPendingRegenerateInvite(false);
    };

    const handleSave = async (e) => {
        if (e?.preventDefault) e.preventDefault();
        if (!isLeader || !hasChanges) return;

        setLoading(true);
        try {
            let latestTeam = team;
            if (nameChanged || descriptionChanged) {
                const res = await axios.patch(
                    `${BASE_URL}/teams/${team._id}`,
                    { name, description, logo: team.logo },
                    { withCredentials: true }
                );
                latestTeam = res.data?.team || { ...latestTeam, name, description };
            }
            if (pendingRegenerateInvite) {
                const inviteRes = await axios.post(`${BASE_URL}/teams/${team._id}/invite`, {}, { withCredentials: true });
                setInviteCode(inviteRes.data.inviteCode);
                latestTeam = { ...latestTeam, inviteCode: inviteRes.data.inviteCode };
            }
            setPendingRegenerateInvite(false);
            onUpdate(latestTeam);
            setAlertData({
                type: 'success',
                title: 'Changes Saved',
                message: pendingRegenerateInvite
                    ? 'Team settings updated and a new invite link has been generated.'
                    : 'Settings saved successfully.',
            });
        } catch (err) {
            setAlertData({ type: 'error', message: err.response?.data?.error || "Failed to save settings" });
        } finally {
            setLoading(false);
        }
    };

    const handleQueueRegenerateCode = () => {
        if (!isLeader) return;
        setPendingRegenerateInvite(true);
        setIsRegenerateModalOpen(false);
    };

    const copyCode = () => {
        const inviterParam = currentUser?._id ? `?by=${currentUser._id}` : '';
        const fullLink = `${window.location.origin}/invite/${inviteCode}${inviterParam}`;
        navigator.clipboard.writeText(fullLink);
        setAlertData({ type: 'success', title: 'Copied!', message: "Invite link copied to clipboard!" });
    };

    return (
        <div className={`space-y-6 transition-[padding] duration-300 ${hasChanges ? 'pb-24' : ''}`}>
            <div className="bg-transparent rounded-2xl py-2 space-y-6">
                <h3 className="text-lg font-bold text-theme-text-primary">General Settings</h3>

                <form onSubmit={handleSave} className="space-y-5">
                    <div>
                        <label className="block text-xs font-medium text-theme-text-muted uppercase tracking-wider mb-1.5">Team Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            disabled={!isLeader}
                            className="w-full bg-[#0b0c0f] hover:bg-[#191b20] rounded-xl px-4 py-3 text-theme-text-primary focus:outline-none focus:ring-1 focus:ring-white/25 transition-all disabled:opacity-50"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-theme-text-muted uppercase tracking-wider mb-1.5">Description</label>
                        {isLeader ? (
                            <WritingBenchField
                                label="Team Description"
                                value={description}
                                onChange={(text) => setDescription(text)}
                                maxLength={500}
                                size="xs"
                                placeholder="Describe what this team is building..."
                            />
                        ) : (
                            <div className="rounded-2xl bg-[#0b0c0f] px-4 py-3.5 min-h-[84px]">
                                <WritingBenchContent
                                    value={description}
                                    fallbackMode="markdown"
                                    emptyText="No description provided."
                                />
                            </div>
                        )}
                    </div>
                </form>
            </div>

            {canManageInvite && (
                <div className="bg-[#0b0c0f] rounded-2xl p-7 shadow-[0_6px_28px_rgba(0,0,0,0.45)]">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <h3 className="text-lg font-bold text-theme-text-primary">Invite Link</h3>
                        {pendingRegenerateInvite && (
                            <span className="px-2.5 py-1 rounded-full bg-[#0070F3]/15 text-[#3291FF] text-[11px] font-semibold">
                                Pending new link — save to apply
                            </span>
                        )}
                    </div>
                    <p className="text-sm text-theme-text-muted mb-6">Share this link with others so they can join your team.</p>

                    <div className="flex items-center gap-4">
                        <div className={`bg-[#111318] rounded-xl px-4 py-3.5 flex-1 flex items-center justify-between overflow-hidden transition-opacity ${pendingRegenerateInvite ? 'opacity-55' : ''}`}>
                            <span className={`font-mono text-sm text-theme-text-secondary truncate mr-2 ${pendingRegenerateInvite ? 'line-through' : ''}`}>
                                {window.location.origin}/invite/{inviteCode}{currentUser?._id ? `?by=${currentUser._id}` : ''}
                            </span>
                            <button onClick={copyCode} className="text-theme-text-muted hover:text-theme-text-primary transition-colors shrink-0 cursor-pointer" title="Copy to clipboard">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 8m0 2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2z" /><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></svg>
                            </button>
                        </div>
                        {isLeader && (
                            <button
                                type="button"
                                onClick={() => setIsRegenerateModalOpen(true)}
                                disabled={loading || pendingRegenerateInvite}
                                className="bg-theme-bg-secondary hover:bg-white hover:text-black text-theme-text-primary font-bold py-3.5 px-5 rounded-xl transition-all disabled:opacity-45 disabled:hover:bg-theme-bg-secondary disabled:hover:text-theme-text-primary whitespace-nowrap shadow-sm cursor-pointer disabled:cursor-not-allowed"
                            >
                                {pendingRegenerateInvite ? 'Revoke Queued' : 'Revoke Link'}
                            </button>
                        )}
                    </div>
                </div>
            )}

            {isLeader && (
                <div className="bg-red-500/[0.02] border border-red-500/20 rounded-2xl p-4 md:p-6 space-y-6">
                    <div>
                        <h3 className="text-lg font-medium text-red-400 mb-1">Danger Zone</h3>
                        <p className="text-sm text-theme-text-muted">Irreversible and destructive team governance actions.</p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 py-4 border-t border-red-500/10">
                        <div>
                            <div className="text-sm font-medium text-theme-text-primary mb-0.5">Archive Team</div>
                            <div className="text-xs text-theme-text-muted">Temporarily deactivate this team and hide it from active workspaces.</div>
                        </div>
                        <button
                            onClick={onArchive}
                            className="bg-[#0070F3]/10 hover:bg-[#0070F3]/20 text-[#3291FF] border border-[#0070F3]/20 px-5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all hover:scale-105 active:scale-95 shrink-0"
                        >
                            Archive Team
                        </button>
                    </div>

                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-2 border-t border-red-500/10">
                        <div>
                            <div className="text-sm font-medium text-theme-text-primary mb-0.5">Delete Team</div>
                            <div className="text-xs text-theme-text-muted">Permanently eradicate this team along with all associated projects, issues, and contributions.</div>
                        </div>
                        <button
                            onClick={onDelete}
                            className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 px-5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all hover:scale-105 active:scale-95 shrink-0"
                        >
                            Delete Team
                        </button>
                    </div>
                </div>
            )}

            <DeleteConfirmModal
                isOpen={isRegenerateModalOpen}
                onClose={() => setIsRegenerateModalOpen(false)}
                onConfirm={handleQueueRegenerateCode}
                title="Revoke Invite Link"
                itemType="Link"
                itemName={team?.name}
                requiredText="REVOKE"
                description="This will queue a new invite link. Click Save Changes in the bottom bar to apply it."
                warning="Once saved, anyone with the old link will no longer be able to join."
                buttonText="Stage Revoke"
                theme="amber"
                loading={false}
            />
            <AlertModal
                isOpen={!!alertData}
                onClose={() => setAlertData(null)}
                {...alertData}
            />

            {createPortal(
                <AnimatePresence>
                    {hasChanges && (
                        <motion.div
                            role="region"
                            aria-label="Unsaved team settings changes"
                            initial={{ opacity: 0, y: 36, scale: 0.94 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 24, scale: 0.95 }}
                            transition={{ type: 'spring', stiffness: 420, damping: 32, mass: 0.8 }}
                            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[9000] w-[min(560px,calc(100vw-2rem))]"
                        >
                            <div className="bg-[#0e1015]/95 backdrop-blur-2xl rounded-2xl shadow-[0_24px_60px_rgba(0,0,0,0.85)] px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                    <span className="w-2 h-2 rounded-full bg-white shrink-0 animate-pulse" aria-hidden="true" />
                                    <div className="min-w-0">
                                        <p className="text-sm font-bold text-white leading-tight">Unsaved changes</p>
                                        <p className="text-[11px] text-zinc-400 truncate mt-0.5">
                                            Modified: {changedLabels.join(', ')}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 shrink-0 ml-auto">
                                    <button
                                        type="button"
                                        onClick={handleCancel}
                                        disabled={loading}
                                        className="px-4 py-2 rounded-xl bg-white/[0.07] hover:bg-white/[0.14] text-zinc-200 hover:text-white text-xs font-bold transition-colors disabled:opacity-40 cursor-pointer"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleSave}
                                        disabled={loading}
                                        className="px-5 py-2 rounded-xl bg-white hover:bg-zinc-200 text-black text-xs font-bold transition-colors shadow-md disabled:opacity-50 cursor-pointer flex items-center gap-2"
                                    >
                                        {loading && (
                                            <span className="w-3.5 h-3.5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                                        )}
                                        <span>{loading ? 'Saving...' : 'Save Changes'}</span>
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>,
                document.body
            )}
        </div>
    );
};

export default TeamSettingsPanel;
