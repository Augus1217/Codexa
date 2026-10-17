import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import BASE_URL from '../../auth/baseURL';
import { X, Link2 } from 'lucide-react';

const extractInviteCode = (input) => {
    if (!input) return '';
    const trimmed = input.trim();
    // Matches /invite/<code-here> or invite/<code-here>
    const inviteMatch = trimmed.match(/(?:^|\/)invite\/([a-zA-Z0-9_-]+)/i);
    if (inviteMatch && inviteMatch[1]) {
        return inviteMatch[1];
    }
    // If a full URL was pasted with the code as the last segment
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
        try {
            const url = new URL(trimmed);
            const segments = url.pathname.split('/').filter(Boolean);
            if (segments.length > 0) return segments[segments.length - 1];
        } catch (e) {
            // fallback
        }
    }
    return trimmed;
};

const JoinTeamModal = ({ isOpen, onClose, onSuccess }) => {
    const [code, setCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const parsedCode = useMemo(() => extractInviteCode(code), [code]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const targetCode = extractInviteCode(code);
        if (!targetCode) return;

        setLoading(true);
        setError(null);
        try {
            const res = await axios.post(`${BASE_URL}/teams/join`, { code: targetCode }, { withCredentials: true });
            onSuccess(res.data.team);
            setCode('');
            onClose();
        } catch (err) {
            setError(err.response?.data?.message || err.response?.data?.error || 'Failed to join team');
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setCode('');
        setError(null);
        onClose();
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-theme-bg-primary/60 backdrop-blur-sm"
                        onClick={handleClose}
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="relative w-full max-w-md bg-theme-bg-primary rounded-2xl p-7 shadow-2xl overflow-hidden border border-theme-border-primary/10"
                    >
                        <div className="flex items-center justify-between mb-2">
                            <h2 className="text-2xl font-bold text-theme-text-primary font-sans tracking-tight">Join a Team</h2>
                            <button 
                                type="button"
                                onClick={handleClose}
                                className="w-8 h-8 rounded-full flex items-center justify-center text-theme-text-muted hover:text-theme-text-primary hover:bg-theme-bg-secondary transition-colors cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>
                        <p className="text-sm text-theme-text-muted mb-6">Enter an invite code or paste the full invite link to join the team workspace.</p>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-theme-text-muted uppercase tracking-wider mb-1.5">
                                    Invite Code or Link *
                                </label>
                                <input
                                    type="text"
                                    required
                                    autoFocus
                                    value={code}
                                    onChange={(e) => {
                                        setCode(e.target.value);
                                        if (error) setError(null);
                                    }}
                                    placeholder="e.g. eUS9Dulk or http://localhost:5173/invite/..."
                                    className="w-full bg-theme-bg-secondary border border-theme-border-primary/15 rounded-xl px-4 py-3 text-theme-text-primary placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-white transition-all shadow-inner text-sm font-mono"
                                />

                                {parsedCode && parsedCode !== code.trim() && (
                                    <div className="text-[11px] text-theme-text-muted mt-2 flex items-center gap-1.5 font-mono bg-theme-bg-secondary/70 border border-theme-border-primary/10 px-2.5 py-1.5 rounded-lg">
                                        <Link2 size={13} className="text-theme-text-muted shrink-0" />
                                        <span>Detected code:</span>
                                        <span className="text-theme-text-primary font-bold bg-theme-border-primary/10 px-1.5 py-0.5 rounded">{parsedCode}</span>
                                    </div>
                                )}
                            </div>

                            {error && (
                                <motion.div 
                                    initial={{ opacity: 0, y: -5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="text-red-400 text-sm bg-red-400/10 rounded-lg p-3 border border-red-400/20"
                                >
                                    {error}
                                </motion.div>
                            )}

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={handleClose}
                                    className="flex-1 bg-theme-bg-secondary hover:bg-theme-border-primary/10 text-theme-text-muted hover:text-theme-text-primary font-bold py-3 px-4 rounded-xl transition-colors shadow-sm cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading || !code.trim()}
                                    className="flex-1 bg-theme-text-primary hover:opacity-90 text-theme-bg-primary font-extrabold py-3 px-4 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg cursor-pointer"
                                >
                                    {loading ? 'Joining...' : 'Join Team'}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default JoinTeamModal;
