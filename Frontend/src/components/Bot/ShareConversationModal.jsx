import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Copy, Check, X, Share2, Globe, Lock } from "lucide-react";
import BASE_URL from "../../Pages/auth/baseURL";

export default function ShareConversationModal({ isOpen, onClose, conversationId }) {
    const [isLoading, setIsLoading] = useState(false);
    const [shareUrl, setShareUrl] = useState(null);
    const [isCopied, setIsCopied] = useState(false);
    const [error, setError] = useState(null);

    const handleShare = async (enable = true) => {
        setIsLoading(true);
        setError(null);
        try {
            const res = await fetch(`${BASE_URL}/conversations/${conversationId}/share`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ enable }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Failed to update sharing settings");

            if (enable && data.shareUrl) {
                // Prepend origin to make it an absolute URL
                const absoluteUrl = `${window.location.origin}${data.shareUrl}`;
                setShareUrl(absoluteUrl);
            } else {
                setShareUrl(null);
                onClose();
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const copyToClipboard = () => {
        if (!shareUrl) return;
        navigator.clipboard.writeText(shareUrl);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-theme-bg-primary/60 backdrop-blur-sm"
                />
                
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                    className="relative w-full max-w-md bg-[#16161a] border border-theme-border-primary/10 rounded-2xl p-6 shadow-2xl overflow-hidden"
                >
                    <div className="flex items-start justify-between mb-4">
                        <div className="flex flex-col">
                            <h3 className="text-lg font-semibold text-zinc-100 flex items-center gap-2">
                                <Share2 className="w-5 h-5 text-purple-400" />
                                Share Conversation
                            </h3>
                            <p className="text-sm text-theme-text-muted mt-1">
                                Create a public, read-only link to share this chat.
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-1.5 rounded-lg hover:bg-white/10 text-theme-text-muted transition-colors"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    {error && (
                        <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-sm text-red-400">
                            {error}
                        </div>
                    )}

                    {!shareUrl ? (
                        <div className="flex flex-col gap-3 mt-6">
                            <button
                                onClick={() => handleShare(true)}
                                disabled={isLoading}
                                className="w-full flex items-center justify-center gap-2 py-2.5 bg-purple-500 hover:bg-purple-600 text-theme-text-primary rounded-xl font-medium transition-colors shadow-lg shadow-purple-500/20 disabled:opacity-50"
                            >
                                {isLoading ? (
                                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                ) : (
                                    <>
                                        <Globe className="w-4 h-4" />
                                        Create Public Link
                                    </>
                                )}
                            </button>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-4 mt-2">
                            <div className="flex items-center gap-2 p-3 bg-[#0d0d0f] border border-theme-border-primary/10 rounded-xl">
                                <input
                                    type="text"
                                    readOnly
                                    value={shareUrl}
                                    className="flex-1 bg-transparent text-sm text-zinc-200 outline-none"
                                />
                                <button
                                    onClick={copyToClipboard}
                                    className="p-2 bg-white/10 hover:bg-white/20 rounded-lg text-zinc-200 transition-colors"
                                    title="Copy link"
                                >
                                    {isCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                                </button>
                            </div>
                            
                            <p className="text-[11px] text-theme-text-disabled leading-relaxed">
                                Anyone with this link can view the conversation. 
                                They will not be able to send new messages or see your private details.
                            </p>
                            
                            <button
                                onClick={() => handleShare(false)}
                                disabled={isLoading}
                                className="w-full flex items-center justify-center gap-2 py-2.5 mt-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-xl font-medium border border-rose-500/20 transition-colors disabled:opacity-50"
                            >
                                <Lock className="w-4 h-4" />
                                Stop Sharing
                            </button>
                        </div>
                    )}
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
