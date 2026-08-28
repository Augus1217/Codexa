import { motion, AnimatePresence } from 'framer-motion';

const AlertModal = ({ isOpen, onClose, title, message, type = 'info' }) => {
    if (!isOpen) return null;

    const getThemeConfig = () => {
        switch (type) {
            case 'success':
                return {
                    accent: 'from-emerald-500 to-teal-500',
                    border: 'border-emerald-500/30',
                    modalBg: 'bg-[#0a0a0a]',
                    bgIcon: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
                    buttonBg: 'bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white shadow-[0_0_15px_rgba(16,185,129,0.25)]',
                    defaultTitle: 'Success',
                    icon: (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                        </svg>
                    )
                };
            case 'error':
                return {
                    accent: 'from-red-500 to-rose-600',
                    border: 'border-red-500/30',
                    modalBg: 'bg-[#0a0a0a]',
                    bgIcon: 'bg-red-500/10 border-red-500/20 text-red-400',
                    buttonBg: 'bg-red-600 hover:bg-red-500 active:bg-red-700 text-white shadow-[0_0_15px_rgba(239,68,68,0.25)]',
                    defaultTitle: 'Error',
                    icon: (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    )
                };
            case 'github':
                return {
                    accent: 'from-white to-zinc-400',
                    border: 'border-white/[0.06]',
                    modalBg: 'bg-[#000000]',
                    bgIcon: 'bg-[#0a0a0a] border-white/[0.1] text-white',
                    buttonBg: 'bg-[#0a0a0a] border border-white/[0.1] hover:bg-white/[0.05] active:bg-white/[0.1] text-white shadow-[0_0_15px_rgba(255,255,255,0.05)]',
                    defaultTitle: 'GitHub Connection',
                    icon: (
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.579.688.481C19.137 20.162 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
                        </svg>
                    )
                };
            default: // info
                return {
                    accent: 'from-blue-500 to-indigo-600',
                    border: 'border-blue-500/30',
                    modalBg: 'bg-[#0a0a0a]',
                    bgIcon: 'bg-blue-500/10 border-blue-500/20 text-blue-400',
                    buttonBg: 'bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white shadow-[0_0_15px_rgba(59,130,246,0.25)]',
                    defaultTitle: 'Information',
                    icon: (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    )
                };
        }
    };

    const theme = getThemeConfig();

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-black/70 backdrop-blur-sm"
                    onClick={onClose}
                />
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className={`relative w-full max-w-sm ${theme.modalBg || 'bg-[#0a0a0a]'} border ${theme.border} rounded-2xl p-4 md:p-6 shadow-2xl overflow-hidden`}
                >
                    {/* Top gradient accent line */}
                    <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${theme.accent}`} />

                    <div className="flex items-start gap-3.5 mb-4">
                        <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${theme.bgIcon}`}>
                            {theme.icon}
                        </div>
                        <div className="flex-1 min-w-0 pt-0.5">
                            <h3 className="text-lg font-bold text-white tracking-tight leading-tight">
                                {title || theme.defaultTitle}
                            </h3>
                        </div>
                    </div>

                    <p className="text-sm text-zinc-300 leading-relaxed mb-6">
                        {message}
                    </p>

                    <button
                        type="button"
                        onClick={onClose}
                        autoFocus
                        className={`w-full font-medium py-2.5 px-4 rounded-xl transition-all text-sm flex items-center justify-center ${theme.buttonBg}`}
                    >
                        Got it
                    </button>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default AlertModal;
