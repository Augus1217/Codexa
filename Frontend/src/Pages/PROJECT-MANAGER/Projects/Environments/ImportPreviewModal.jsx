import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

const ImportPreviewModal = ({ isOpen, onClose, onImport, parsedData, existingKeys }) => {
    const [overrideDuplicates, setOverrideDuplicates] = useState(false);

    if (!isOpen || !parsedData) return null;

    // Determine duplicates and new keys
    const duplicates = parsedData.variables.filter(v => existingKeys.includes(v.key));
    const newVars = parsedData.variables.filter(v => !existingKeys.includes(v.key));

    const handleConfirm = () => {
        const finalVariables = [...newVars];
        if (overrideDuplicates) {
            finalVariables.push(...duplicates);
        }
        onImport(finalVariables);
        onClose();
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                    />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="relative w-full max-w-2xl bg-theme-bg-secondary border border-theme-border-primary/10 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
                    >
                        <div className="flex items-center justify-between p-6 border-b border-theme-border-primary/10 shrink-0">
                            <div>
                                <h3 className="text-xl font-semibold text-theme-text-primary">Import Environment Variables</h3>
                                <p className="text-sm text-theme-text-muted mt-1">
                                    We detected multiple environment variables in your pasted content.
                                </p>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 text-theme-text-muted hover:text-theme-text-primary hover:bg-theme-bg-tertiary rounded-lg transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6 overflow-y-auto scrollbar-none custom-scrollbar">
                            <div className="grid grid-cols-3 gap-4 mb-6">
                                <div className="bg-theme-bg-tertiary rounded-lg p-4 border border-theme-border-primary/5">
                                    <div className="text-sm text-theme-text-muted mb-1">Total Detected</div>
                                    <div className="text-2xl font-bold text-theme-text-primary">{parsedData.variables.length}</div>
                                </div>
                                <div className="bg-emerald-500/10 rounded-lg p-4 border border-emerald-500/20">
                                    <div className="text-sm text-emerald-400 mb-1">New Variables</div>
                                    <div className="text-2xl font-bold text-emerald-400">{newVars.length}</div>
                                </div>
                                <div className={`rounded-lg p-4 border ${duplicates.length > 0 ? 'bg-amber-500/10 border-amber-500/20' : 'bg-theme-bg-tertiary border-theme-border-primary/5'}`}>
                                    <div className={`text-sm mb-1 ${duplicates.length > 0 ? 'text-amber-400' : 'text-theme-text-muted'}`}>Conflicts</div>
                                    <div className={`text-2xl font-bold ${duplicates.length > 0 ? 'text-amber-400' : 'text-theme-text-primary'}`}>{duplicates.length}</div>
                                </div>
                            </div>

                            {parsedData.errors.length > 0 && (
                                <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/20 rounded-lg flex items-start gap-3">
                                    <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                                    <div>
                                        <h4 className="text-sm font-medium text-rose-400 mb-1">Could not parse {parsedData.errors.length} line(s)</h4>
                                        <ul className="text-xs text-rose-400/80 space-y-1 list-disc list-inside">
                                            {parsedData.errors.slice(0, 3).map((err, idx) => (
                                                <li key={idx}>Line {err.line}: {err.message}</li>
                                            ))}
                                            {parsedData.errors.length > 3 && <li>...and {parsedData.errors.length - 3} more</li>}
                                        </ul>
                                    </div>
                                </div>
                            )}

                            {duplicates.length > 0 && (
                                <div className="mb-6">
                                    <h4 className="text-sm font-medium text-theme-text-primary mb-3 flex items-center gap-2">
                                        <AlertCircle className="w-4 h-4 text-amber-400" />
                                        Duplicate Keys Detected
                                    </h4>
                                    <div className="bg-theme-bg-tertiary rounded-lg border border-theme-border-primary/5 p-4">
                                        <p className="text-sm text-theme-text-muted mb-4">
                                            The following keys already exist in your environment. How would you like to handle them?
                                        </p>
                                        <div className="flex flex-wrap gap-2 mb-4">
                                            {duplicates.map(d => (
                                                <span key={d.key} className="px-2 py-1 bg-amber-500/20 text-amber-300 text-xs font-mono rounded">
                                                    {d.key}
                                                </span>
                                            ))}
                                        </div>
                                        <label className="flex items-center gap-3 cursor-pointer group">
                                            <div className="relative flex items-center justify-center">
                                                <input
                                                    type="checkbox"
                                                    className="sr-only"
                                                    checked={overrideDuplicates}
                                                    onChange={(e) => setOverrideDuplicates(e.target.checked)}
                                                />
                                                <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${overrideDuplicates ? 'bg-[#a78bfa] border-[#a78bfa]' : 'border-theme-border-primary/30 group-hover:border-[#a78bfa]'}`}>
                                                    {overrideDuplicates && <CheckCircle2 className="w-3.5 h-3.5 text-black" />}
                                                </div>
                                            </div>
                                            <span className="text-sm text-theme-text-secondary select-none">
                                                Overwrite existing values with the pasted ones
                                            </span>
                                        </label>
                                    </div>
                                </div>
                            )}

                            {newVars.length > 0 && (
                                <div>
                                    <h4 className="text-sm font-medium text-theme-text-primary mb-3">Ready to Import</h4>
                                    <div className="bg-theme-bg-tertiary rounded-lg border border-theme-border-primary/5 overflow-hidden">
                                        <div className="max-h-48 overflow-y-auto scrollbar-none custom-scrollbar p-1">
                                            {newVars.map(v => (
                                                <div key={v.key} className="flex gap-4 px-3 py-2 text-sm border-b border-white/5 last:border-0 hover:bg-white/5 rounded">
                                                    <div className="font-mono text-theme-text-secondary w-1/2 truncate">{v.key}</div>
                                                    <div className="font-mono text-theme-text-muted w-1/2 truncate opacity-50">••••••••••••••••</div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="p-6 border-t border-theme-border-primary/10 flex justify-end gap-3 shrink-0 bg-theme-bg-primary">
                            <button
                                onClick={onClose}
                                className="px-4 py-2 text-sm font-medium text-theme-text-secondary hover:text-theme-text-primary hover:bg-theme-bg-tertiary rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleConfirm}
                                disabled={newVars.length === 0 && (!overrideDuplicates || duplicates.length === 0)}
                                className="px-5 py-2 text-sm font-medium text-black bg-[#ffffff]  disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors shadow-[0_0_15px_rgba(167,139,250,0.3)]"
                            >
                                Import Variables
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default ImportPreviewModal;
