import React from 'react';
import { motion } from 'framer-motion';

const IssueLedgerHistory = ({ history }) => {
    if (!history || history.length === 0) {
        return <div className="text-sm text-theme-text-disabled italic p-4 bg-[#0a0a0a] rounded-lg border border-white/5">No ledger transactions yet.</div>;
    }

    const getTypeColor = (type) => {
        switch (type) {
            case 'ALLOCATE': return 'text-theme-text-muted bg-theme-bg-elevated';
            case 'ASSIGN': return 'text-theme-text-primary bg-white/10 border border-white/20';
            case 'VERIFY': return 'text-zinc-900 bg-zinc-100 font-medium';
            case 'REJECT': return 'text-theme-text-primary bg-theme-bg-elevated border border-theme-border-subtle border-dashed';
            case 'NEEDS_HUMAN_REVIEW': return 'text-theme-text-secondary bg-theme-bg-overlay';
            case 'REASSIGN': return 'text-zinc-200 bg-theme-bg-overlay border border-theme-border-primary/10';
            default: return 'text-theme-text-muted bg-theme-bg-elevated';
        }
    };

    return (
        <div className="bg-[#0a0a0a] border border-white/[0.08] rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-white/[0.06] flex items-center justify-between">
                <h3 className="text-xs font-bold text-theme-text-muted uppercase tracking-wider">Accountability Ledger</h3>
            </div>
            <div className="p-4 space-y-4 max-h-80 overflow-y-auto scrollbar-none custom-scrollbar">
                {history.map((tx, idx) => (
                    <motion.div 
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2, delay: idx * 0.05 }}
                        key={tx._id} 
                        className="flex gap-4 relative"
                    >
                        {idx !== history.length - 1 && (
                            <div className="absolute left-2.5 top-6 bottom-[-16px] w-px bg-white/10 z-0"></div>
                        )}
                        <div className="relative z-10 w-5 h-5 rounded-full bg-[#0a0a0a] border border-white/20 flex items-center justify-center mt-0.5 shrink-0">
                            <div className="w-1.5 h-1.5 rounded-full bg-white/40"></div>
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                                <div className="flex items-center gap-2">
                                    <span className={`text-[10px] px-2 py-0.5 rounded-sm uppercase tracking-wider ${getTypeColor(tx.type)}`}>
                                        {tx.type}
                                    </span>
                                    <span className="text-sm font-medium text-theme-text-secondary">
                                        {tx.hours > 0 ? '+' : ''}{tx.hours.toFixed(1)} hrs
                                    </span>
                                </div>
                                <span className="text-[10px] text-theme-text-disabled">
                                    {new Date(tx.createdAt).toLocaleString()}
                                </span>
                            </div>
                            {tx.reason && (
                                <p className="text-xs text-theme-text-disabled mt-1 pl-1 italic border-l border-theme-border-primary/10 ml-1 py-0.5">
                                    {tx.reason}
                                </p>
                            )}
                            <div className="text-[10px] text-zinc-600 mt-1 font-mono">
                                tx: {tx._id.substring(0, 8)}
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

export default IssueLedgerHistory;
