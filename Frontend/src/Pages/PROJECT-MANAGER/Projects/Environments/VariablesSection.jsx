import React, { useState, useEffect } from 'react';
import axios from 'axios';
import BASE_URL from '../../../auth/baseURL';
import { Plus, Trash2, ChevronDown, Wand2, Eye, EyeOff, Copy, MoreHorizontal, Download, CheckCircle2, XCircle, AlertTriangle, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ImportPreviewModal from './ImportPreviewModal';
import AddFromEnvModal from './AddFromEnvModal';
import { parseEnvContent, isBulkEnvInput } from './utils/envParser';

const VariablesSection = ({ environment, teamId, projectId, hasWriteAccess, hasRevealAccess, hasDeleteAccess }) => {
    const [secrets, setSecrets] = useState([]);
    const [isAdding, setIsAdding] = useState(false);
    const [newRows, setNewRows] = useState([]); // Support adding multiple rows
    const [editingRows, setEditingRows] = useState({}); // { [id]: { key, value } }
    const [editingNoteState, setEditingNoteState] = useState({}); // { [id]: boolean }
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // For revealing existing secrets
    const [revealedValues, setRevealedValues] = useState({});
    const [revealingIds, setRevealingIds] = useState(new Set());
    const [searchQuery, setSearchQuery] = useState('');

    // Bulk import state
    const [previewData, setPreviewData] = useState(null);
    const [activeMenuId, setActiveMenuId] = useState(null);

    // Add menu state
    const [isTopAddMenuOpen, setIsTopAddMenuOpen] = useState(false);
    const [isBottomAddMenuOpen, setIsBottomAddMenuOpen] = useState(false);
    const [isEnvModalOpen, setIsEnvModalOpen] = useState(false);
    const [statusDropdownOpen, setStatusDropdownOpen] = useState(null); // track which secret's status dropdown is open
    
    // Download state
    const [isDownloading, setIsDownloading] = useState(false);

    const generateSecret = () => {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+';
        let result = '';
        for (let i = 0; i < 32; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
    };

    const handleGenerateSecret = () => {
        setIsAdding(true);
        setNewRows([...newRows, { id: Date.now(), key: '', value: generateSecret(), description: '' }]);
        setIsTopAddMenuOpen(false);
        setIsBottomAddMenuOpen(false);
    };

    const validateKey = (key, currentId) => {
        if (!key || !key.trim()) return 'Key is required.';
        if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) return 'Use letters, numbers, and underscores. Keys cannot start with a number.';

        // Check duplicates
        const isDuplicateInSecrets = secrets.some(s => s.key === key && s._id !== currentId);
        const isDuplicateInNew = newRows.some(r => r.key === key && r.id !== currentId);
        if (isDuplicateInSecrets || isDuplicateInNew) return 'This variable already exists.';

        return null;
    };


    const fetchSecrets = async () => {
        try {
            setLoading(true);
            const endpoint = teamId
                ? `${BASE_URL}/api/projects/${projectId}/environments/${environment._id}/secrets`
                : `${BASE_URL}/api/personal-projects/${projectId}/environments/${environment._id}/secrets`;

            const response = await axios.get(endpoint, { withCredentials: true });
            if (response.data.success) {
                // Filter to only show variables (not files)
                setSecrets(response.data.secrets.filter(s => s.type !== 'file'));
            }
        } catch (err) {
            console.error('Failed to load variables', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSecrets();
    }, [environment._id]);

    useEffect(() => {
        const hasUnsavedChanges = newRows.length > 0 || Object.keys(editingRows).length > 0;
        const handleBeforeUnload = (e) => {
            if (hasUnsavedChanges) {
                e.preventDefault();
                e.returnValue = '';
            }
        };

        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [newRows, editingRows]);

    const handleAddRow = () => {
        setIsAdding(true);
        setNewRows([...newRows, { id: Date.now(), key: '', value: '', description: '' }]);
    };

    const handleRemoveNewRow = (id) => {
        const updated = newRows.filter(r => r.id !== id);
        setNewRows(updated);
        if (updated.length === 0) setIsAdding(false);
    };


    const handleExistingChange = (secretId, field, val) => {
        setEditingRows(prev => {
            const existing = prev[secretId] || {
                key: secrets.find(s => s._id === secretId).key,
                description: secrets.find(s => s._id === secretId).description || ''
            };
            return {
                ...prev,
                [secretId]: { ...existing, [field]: val }
            };
        });
    };

    const updateNewRow = (id, field, val) => {
        setNewRows(newRows.map(r => r.id === id ? { ...r, [field]: val } : r));
    };

    const handlePaste = (e) => {
        const text = e.clipboardData.getData('text');
        if (isBulkEnvInput(text)) {
            e.preventDefault();
            const parsed = parseEnvContent(text);
            setPreviewData(parsed);
        }
    };

    const handleImport = (importedVariables) => {
        if (importedVariables.length === 0) return;

        const newRowsToAdd = importedVariables.map((v, i) => ({
            id: Date.now() + i,
            key: v.key,
            value: v.value,
            description: ''
        }));

        setNewRows(prev => {
            const filtered = prev.filter(r => r.key.trim() || r.value.trim());
            return [...filtered, ...newRowsToAdd];
        });

        setIsAdding(true);
    };


    const handleSave = async () => {
        if (!hasWriteAccess) return;

        // Ensure no validation errors in active rows
        for (const row of newRows) {
            const err = validateKey(row.key, row.id);
            if (err) return alert(`Fix error in ${row.key || 'new variable'} before saving`);
        }
        for (const [id, data] of Object.entries(editingRows)) {
            const err = validateKey(data.key, id);
            if (err) return alert(`Fix error in ${data.key} before saving`);
        }

        const validNewRows = newRows.filter(r => r.key.trim());
        const editKeys = Object.keys(editingRows);

        if (validNewRows.length === 0 && editKeys.length === 0) {
            setIsAdding(false);
            return;
        }

        try {
            setSaving(true);
            const endpoint = teamId
                ? `${BASE_URL}/api/projects/${projectId}/environments/${environment._id}/secrets`
                : `${BASE_URL}/api/personal-projects/${projectId}/environments/${environment._id}/secrets`;

            // Handle new rows
            for (const row of validNewRows) {
                const existingSecret = secrets.find(s => s.key === row.key);

                if (existingSecret) {
                    const updateEndpoint = teamId
                        ? `${BASE_URL}/api/projects/${projectId}/environments/${environment._id}/secrets/${existingSecret._id}`
                        : `${BASE_URL}/api/personal-projects/${projectId}/environments/${environment._id}/secrets/${existingSecret._id}`;

                    await axios.patch(updateEndpoint, {
                        value: row.value,
                        description: row.description
                    }, { withCredentials: true });
                } else {
                    await axios.post(endpoint, {
                        key: row.key.trim(),
                        value: row.value,
                        description: row.description,
                        type: 'variable'
                    }, { withCredentials: true });
                }
            }

            // Handle editing existing rows
            for (const [id, data] of Object.entries(editingRows)) {
                const updateEndpoint = teamId
                    ? `${BASE_URL}/api/projects/${projectId}/environments/${environment._id}/secrets/${id}`
                    : `${BASE_URL}/api/personal-projects/${projectId}/environments/${environment._id}/secrets/${id}`;

                await axios.patch(updateEndpoint, {
                    key: data.key,
                    value: data.value, // might be undefined if not changed
                    description: data.description
                }, { withCredentials: true });
            }

            setNewRows([]);
            setEditingRows({});
            setEditingNoteState({});
            setIsAdding(false);
            fetchSecrets();
        } catch (err) {
            if (err.response?.data?.code === 'DUPLICATE_ENV_KEY') {
                alert(`Duplicate key error: ${err.response.data.message}`);
            } else {
                alert(err.response?.data?.message || 'Failed to save variables');
            }
        } finally {
            setSaving(false);
        }
    };

    const handleReveal = async (secret) => {
        if (revealedValues[secret._id]) {
            const newRevealed = { ...revealedValues };
            delete newRevealed[secret._id];
            setRevealedValues(newRevealed);
            return;
        }

        try {
            setRevealingIds(new Set([...revealingIds, secret._id]));
            const endpoint = teamId
                ? `${BASE_URL}/api/projects/${projectId}/environments/${environment._id}/secrets/${secret._id}/reveal`
                : `${BASE_URL}/api/personal-projects/${projectId}/environments/${environment._id}/secrets/${secret._id}/reveal`;

            const response = await axios.post(endpoint, {}, { withCredentials: true });

            if (response.data.success) {
                setRevealedValues({ ...revealedValues, [secret._id]: response.data.value });

                // Auto-hide after 30s
                setTimeout(() => {
                    setRevealedValues(prev => {
                        const updated = { ...prev };
                        delete updated[secret._id];
                        return updated;
                    });
                }, 30000);
            }
        } catch (err) {
            alert('Failed to reveal');
        } finally {
            const newRevealing = new Set(revealingIds);
            newRevealing.delete(secret._id);
            setRevealingIds(newRevealing);
        }
    };

    const handleDelete = async (secretId) => {
        if (!window.confirm('Delete this variable?')) return;
        try {
            const endpoint = teamId
                ? `${BASE_URL}/api/projects/${projectId}/environments/${environment._id}/secrets/${secretId}`
                : `${BASE_URL}/api/personal-projects/${projectId}/environments/${environment._id}/secrets/${secretId}`;

            await axios.delete(endpoint, { withCredentials: true });
            fetchSecrets();
        } catch (err) {
            alert('Failed to delete');
        }
    };

    const handleCopy = (secret) => {
        const valToCopy = revealedValues[secret._id];
        if (valToCopy) {
            navigator.clipboard.writeText(valToCopy);
            // Optionally could add a toast here
        } else {
            // Either copy the key, or alert user to reveal first
            navigator.clipboard.writeText(secret.key);
        }
    };

    const handleDownloadEnv = async () => {
        try {
            setIsDownloading(true);
            const endpoint = teamId
                ? `${BASE_URL}/api/projects/${projectId}/environments/${environment._id}/export`
                : `${BASE_URL}/api/personal-projects/${projectId}/environments/${environment._id}/export`;

            const response = await axios.post(endpoint, {}, {
                withCredentials: true,
                responseType: 'blob' // Important for file download
            });

            // Determine filename from Content-Disposition or fallback
            let filename = `${environment.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}.env`;
            const disposition = response.headers['content-disposition'];
            if (disposition && disposition.indexOf('attachment') !== -1) {
                const filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/;
                const matches = filenameRegex.exec(disposition);
                if (matches != null && matches[1]) {
                    filename = matches[1].replace(/['"]/g, '');
                }
            }

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', filename);
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
            window.URL.revokeObjectURL(url);
            
        } catch (err) {
            if (err.response?.data instanceof Blob) {
                const text = await err.response.data.text();
                try {
                    const json = JSON.parse(text);
                    alert(json.message || 'Unable to download the environment file. Please try again.');
                } catch {
                    alert('Unable to download the environment file. Please try again.');
                }
            } else if (err.response?.data?.message) {
                alert(err.response.data.message);
            } else {
                alert('We couldn\'t decrypt this environment securely. Please try again.');
            }
        } finally {
            setIsDownloading(false);
        }
    };

    const handleStatusUpdate = async (secretId, newStatus) => {
        try {
            const endpoint = teamId
                ? `${BASE_URL}/api/projects/${projectId}/environments/${environment._id}/secrets/${secretId}/status`
                : `${BASE_URL}/api/personal-projects/${projectId}/environments/${environment._id}/secrets/${secretId}/status`;
            
            await axios.patch(endpoint, { status: newStatus }, { withCredentials: true });
            setStatusDropdownOpen(null);
            fetchSecrets(); // refresh
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to update status');
        }
    };

    const getStatusConfig = (status) => {
        switch(status) {
            case 'working': return { icon: <CheckCircle2 className="w-4 h-4" />, color: 'text-emerald-600 dark:text-emerald-500', bg: 'bg-emerald-500/10 hover:bg-emerald-500/20', label: 'Working' };
            case 'not working': return { icon: <XCircle className="w-4 h-4" />, color: 'text-red-600 dark:text-red-500', bg: 'bg-red-500/10 hover:bg-red-500/20', label: 'Not Working' };
            case 'needs a change': return { icon: <AlertTriangle className="w-4 h-4" />, color: 'text-amber-600 dark:text-amber-500', bg: 'bg-amber-500/10 hover:bg-amber-500/20', label: 'Needs Change' };
            default: return { icon: <CheckCircle2 className="w-4 h-4" />, color: 'text-emerald-600 dark:text-emerald-500', bg: 'bg-emerald-500/10 hover:bg-emerald-500/20', label: 'Working' };
        }
    };

    return (
        <div className="border border-theme-border-primary/10 rounded-lg overflow-hidden bg-theme-bg-primary">
            <ImportPreviewModal
                isOpen={!!previewData}
                onClose={() => setPreviewData(null)}
                onImport={handleImport}
                parsedData={previewData}
                existingKeys={secrets.map(s => s.key)}
            />
            <AddFromEnvModal
                isOpen={isEnvModalOpen}
                onClose={() => setIsEnvModalOpen(false)}
                onProcess={(parsed) => {
                    setPreviewData(parsed);
                }}
            />
            <div className="p-6 border-b border-theme-border-primary/10">
                <div className="flex justify-between items-start mb-1">
                    <h2 className="text-lg font-semibold text-theme-text-primary">Environment Variables</h2>
                    {(hasRevealAccess || hasWriteAccess) && secrets.length > 0 && (
                        <button
                            onClick={handleDownloadEnv}
                            disabled={isDownloading}
                            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium bg-theme-bg-primary border border-theme-border-primary/10 rounded-lg hover:bg-theme-border-primary/5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-theme-text-primary"
                        >
                            {isDownloading ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-theme-text-primary/30 border-t-theme-text-primary rounded-full animate-spin" />
                                    Preparing...
                                </>
                            ) : (
                                <>
                                    <Download className="w-4 h-4" />
                                    Download .env
                                </>
                            )}
                        </button>
                    )}
                </div>
                <p className="text-sm text-theme-text-muted">
                    Set environment-specific config and secrets (such as API keys), then read those values from your code.
                </p>
                <div className="mt-6 flex gap-4">
                    {!isAdding && hasWriteAccess && (
                        <div className="flex relative shrink-0">
                            <div className="flex border border-theme-border-primary/10 rounded overflow-hidden">
                                <button
                                    onClick={handleAddRow}
                                    className="flex items-center gap-2 px-4 py-1.5 text-sm font-medium hover:bg-theme-border-primary/5 transition-colors"
                                >
                                    <Plus className="w-4 h-4" /> Add variable
                                </button>
                                <div className="w-[1px] bg-white/10" />
                                <button
                                    onClick={() => setIsTopAddMenuOpen(!isTopAddMenuOpen)}
                                    className="px-2 py-1.5 hover:bg-theme-border-primary/5 transition-colors"
                                >
                                    <ChevronDown className="w-4 h-4" />
                                </button>
                            </div>
                            <AnimatePresence>
                                {isTopAddMenuOpen && (
                                    <>
                                        <div className="fixed inset-0 z-40" onClick={() => setIsTopAddMenuOpen(false)} />
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0.95, y: 5 }}
                                            animate={{ opacity: 1, scale: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 0.95, y: 5 }}
                                            className="absolute left-0 top-full mt-2 w-48 bg-theme-bg-primary border border-theme-border-primary/10 rounded-lg shadow-xl z-50 py-1"
                                        >
                                            <button
                                                onClick={handleGenerateSecret}
                                                className="w-full text-left px-4 py-2 text-sm text-theme-text-primary hover:bg-theme-border-primary/5 transition-colors"
                                            >
                                                Generate secret
                                            </button>
                                            <button
                                                onClick={() => { setIsTopAddMenuOpen(false); setIsEnvModalOpen(true); }}
                                                className="w-full text-left px-4 py-2 text-sm text-theme-text-primary hover:bg-theme-border-primary/5 transition-colors"
                                            >
                                                Import from .env
                                            </button>
                                        </motion.div>
                                    </>
                                )}
                            </AnimatePresence>
                        </div>
                    )}

                    <div className="relative flex-1 max-w-sm">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-text-disabled" />
                        <input 
                            type="text" 
                            placeholder="Search by variable name..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-theme-bg-primary border border-theme-border-primary/10 rounded-lg pl-9 pr-4 py-1.5 text-sm font-mono text-theme-text-primary placeholder:text-zinc-600 focus:outline-none focus:border-[#a78bfa]"
                        />
                    </div>
                </div>
            </div>

            {secrets.length === 0 && !isAdding && (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="w-12 h-12 rounded-full bg-theme-border-primary/5 flex items-center justify-center mb-4">
                        <Wand2 className="w-6 h-6 text-theme-text-muted" />
                    </div>
                    <h3 className="text-sm font-medium text-theme-text-primary mb-1">No environment variables yet</h3>
                    <p className="text-sm text-theme-text-muted max-w-sm mb-6">
                        Add your first variable or paste an entire .env file to get started.
                    </p>
                    {hasWriteAccess && (
                        <button
                            onClick={handleAddRow}
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-white text-black hover:bg-gray-100 rounded transition-colors"
                        >
                            <Plus className="w-4 h-4" /> Add variable
                        </button>
                    )}
                </div>
            )}

            {/* Variable Table */}
            {(secrets.length > 0 || isAdding) && (
                <div className="w-full">
                    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto] gap-4 px-6 py-3 border-b border-theme-border-primary/10 text-xs font-semibold text-theme-text-disabled tracking-wider">
                        <div className="flex items-center gap-2">
                            <div className="w-14 text-left shrink-0">STATUS</div>
                            <div>KEY</div>
                        </div>
                        <div>VALUE</div>
                        <div className="w-24"></div>
                    </div>

                    <div className="divide-y divide-white/5">
                        {/* Existing Secrets */}
                        {secrets.filter(s => s.key.toLowerCase().includes(searchQuery.toLowerCase())).map(secret => {
                            const editing = editingRows[secret._id];
                            const currentKey = editing !== undefined ? editing.key : secret.key;
                            const currentDesc = editing !== undefined ? editing.description : (secret.description || '');
                            const keyError = validateKey(currentKey, secret._id);
                            const showNote = !!currentDesc || (editing && editing.forceShowNote);
                            const isNoteEditing = editingNoteState[secret._id] || (!secret.description && editing?.forceShowNote);

                            return (
                                <div key={secret._id} className="flex flex-col gap-2 px-6 py-4 border-b border-white/5 hover:bg-theme-bg-tertiary transition-colors group">
                                    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto] gap-4 items-start">
                                        <div className="flex flex-col w-full min-w-0">
                                            <div className="flex items-center gap-2 w-full">
                                                <div className="relative shrink-0 w-14 flex items-center justify-start">
                                                    {!editing && (
                                                        <>
                                                            <button
                                                                onClick={() => setStatusDropdownOpen(statusDropdownOpen === secret._id ? null : secret._id)}
                                                                title={getStatusConfig(secret.status).label}
                                                                className={`flex items-center justify-center p-1.5 rounded-md transition-colors border border-transparent ${getStatusConfig(secret.status).bg} ${getStatusConfig(secret.status).color}`}
                                                            >
                                                                {getStatusConfig(secret.status).icon}
                                                            </button>
                                                            <AnimatePresence>
                                                                {statusDropdownOpen === secret._id && (
                                                                    <>
                                                                        <div className="fixed inset-0 z-40" onClick={() => setStatusDropdownOpen(null)} />
                                                                        <motion.div
                                                                            initial={{ opacity: 0, y: 5 }}
                                                                            animate={{ opacity: 1, y: 0 }}
                                                                            exit={{ opacity: 0, y: 5 }}
                                                                            className="absolute left-0 mt-1 w-40 bg-theme-bg-primary border border-theme-border-primary/10 rounded-lg shadow-xl z-50 py-1 overflow-hidden"
                                                                        >
                                                                            {['working', 'not working', 'needs a change'].map(st => (
                                                                                <button
                                                                                    key={st}
                                                                                    onClick={() => handleStatusUpdate(secret._id, st)}
                                                                                    className={`w-full flex items-center gap-2 px-3 py-2 text-xs hover:bg-theme-border-primary/5 transition-colors ${getStatusConfig(st).color}`}
                                                                                >
                                                                                    {getStatusConfig(st).icon}
                                                                                    {getStatusConfig(st).label}
                                                                                </button>
                                                                            ))}
                                                                        </motion.div>
                                                                    </>
                                                                )}
                                                            </AnimatePresence>
                                                        </>
                                                    )}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <input
                                                        type="text"
                                                        value={currentKey}
                                                        onChange={(e) => handleExistingChange(secret._id, 'key', e.target.value.toUpperCase())}
                                                        readOnly={!hasWriteAccess}
                                                        className={`w-full bg-theme-bg-primary border rounded px-3 py-1.5 text-sm font-mono text-theme-text-secondary focus:outline-none ${keyError ? 'border-red-500/50 focus:border-red-500' : 'border-theme-border-primary/10 focus:border-[#a78bfa]'}`}
                                                    />
                                                </div>
                                            </div>
                                            {keyError && <div className="text-red-400 text-xs mt-1.5 flex items-center gap-1">⚠ {keyError}</div>}
                                        </div>
                                        <div className="relative flex min-w-0 w-full">
                                            <textarea
                                                value={revealingIds.has(secret._id) ? 'Decrypting...' : (revealedValues[secret._id] ? revealedValues[secret._id].replace(/\\n/g, '\n') : (editing?.value !== undefined ? editing.value.replace(/\\n/g, '\n') : '••••••••••••••••'))}
                                                onChange={(e) => handleExistingChange(secret._id, 'value', e.target.value)}
                                                readOnly={!hasWriteAccess}
                                                rows={revealedValues[secret._id] ? revealedValues[secret._id].replace(/\\n/g, '\n').split('\n').length : (editing?.value ? editing.value.replace(/\\n/g, '\n').split('\n').length : 1)}
                                                className="w-full bg-theme-bg-primary border border-theme-border-primary/10 rounded px-3 py-1.5 text-sm font-mono text-theme-text-muted focus:outline-none focus:border-[#a78bfa] resize-none break-all"
                                            />
                                        </div>
                                        <div className="flex items-center justify-end gap-3 w-28 pt-1.5">
                                            <button
                                                onClick={() => handleCopy(secret)}
                                                className="text-theme-text-disabled hover:text-theme-text-primary"
                                                title="Copy Key (or Value if revealed)"
                                            >
                                                <Copy className="w-4 h-4" />
                                            </button>
                                            {hasRevealAccess && (
                                                <button
                                                    onClick={() => handleReveal(secret)}
                                                    className="text-theme-text-disabled hover:text-theme-text-primary"
                                                    title="Reveal Value"
                                                >
                                                    {revealedValues[secret._id] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                                </button>
                                            )}

                                            <div className="relative">
                                                <button
                                                    onClick={() => setActiveMenuId(activeMenuId === secret._id ? null : secret._id)}
                                                    className="text-theme-text-disabled hover:text-theme-text-primary p-1"
                                                >
                                                    <MoreHorizontal className="w-4 h-4" />
                                                </button>

                                                <AnimatePresence>
                                                    {activeMenuId === secret._id && (
                                                        <>
                                                            <div
                                                                className="fixed inset-0 z-40"
                                                                onClick={() => setActiveMenuId(null)}
                                                            />
                                                            <motion.div
                                                                initial={{ opacity: 0, scale: 0.95 }}
                                                                animate={{ opacity: 1, scale: 1 }}
                                                                exit={{ opacity: 0, scale: 0.95 }}
                                                                className="absolute right-0 top-full mt-1 w-36 bg-theme-bg-primary border border-theme-border-primary/10 rounded-lg shadow-xl overflow-hidden z-50 py-1"
                                                            >
                                                                {!showNote && (
                                                                    <button
                                                                        onClick={() => { handleExistingChange(secret._id, 'forceShowNote', true); setActiveMenuId(null); }}
                                                                        className="w-full text-left px-4 py-2 text-sm text-theme-text-secondary hover:bg-theme-border-primary/5 transition-colors"
                                                                    >
                                                                        Add Note
                                                                    </button>
                                                                )}
                                                                {showNote && !isNoteEditing && (
                                                                    <button
                                                                        onClick={() => {
                                                                            setEditingNoteState(prev => ({ ...prev, [secret._id]: true }));
                                                                            setActiveMenuId(null);
                                                                        }}
                                                                        className="w-full text-left px-4 py-2 text-sm text-theme-text-secondary hover:bg-theme-border-primary/5 transition-colors"
                                                                    >
                                                                        Edit Note
                                                                    </button>
                                                                )}
                                                                {showNote && (
                                                                    <button
                                                                        onClick={() => {
                                                                            handleExistingChange(secret._id, 'description', '');
                                                                            handleExistingChange(secret._id, 'forceShowNote', false);
                                                                            setEditingNoteState(prev => ({ ...prev, [secret._id]: false }));
                                                                            setActiveMenuId(null);
                                                                        }}
                                                                        className="w-full text-left px-4 py-2 text-sm text-theme-text-secondary hover:bg-theme-border-primary/5 transition-colors"
                                                                    >
                                                                        Delete Note
                                                                    </button>
                                                                )}
                                                                {hasDeleteAccess && (
                                                                    <button
                                                                        onClick={() => { handleDelete(secret._id); setActiveMenuId(null); }}
                                                                        className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                                                                    >
                                                                        Delete
                                                                    </button>
                                                                )}
                                                            </motion.div>
                                                        </>
                                                    )}
                                                </AnimatePresence>
                                            </div>
                                        </div>
                                    </div>
                                    {showNote && (
                                        <div className="mt-1 flex flex-col gap-1 w-full">
                                            <span className="text-xs text-theme-text-muted ml-1">Note</span>
                                            <div className="flex gap-2 items-start">
                                                <textarea
                                                    value={currentDesc}
                                                    onChange={(e) => handleExistingChange(secret._id, 'description', e.target.value)}
                                                    placeholder="Add a note about this variable..."
                                                    rows={1}
                                                    readOnly={!hasWriteAccess || !isNoteEditing}
                                                    className={`flex-1 bg-transparent border border-transparent rounded px-3 py-1.5 text-sm text-theme-text-secondary placeholder:text-zinc-600 focus:outline-none resize-none transition-colors ${(!hasWriteAccess || !isNoteEditing) ? '' : 'hover:border-theme-border-primary/10 focus:border-theme-border-primary/20'}`}
                                                />
                                                {hasWriteAccess && isNoteEditing && (
                                                    <button
                                                        onClick={handleSave}
                                                        disabled={saving}
                                                        className="px-3 py-1.5 text-xs font-medium bg-white text-black hover:bg-gray-100 rounded transition-colors disabled:opacity-50 flex-shrink-0"
                                                    >
                                                        {saving ? 'Saving...' : 'Save'}
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                        {/* New Rows being added */}
                        <AnimatePresence>
                            {isAdding && newRows.map(row => {
                                const keyError = validateKey(row.key, row.id);
                                const showNote = !!row.description || row.forceShowNote;
                                return (
                                    <motion.div
                                        key={row.id}
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="flex flex-col gap-2 px-6 py-4 items-start bg-black border-b border-theme-border-primary/10"
                                    >
                                        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto] gap-4 items-start w-full">
                                            <div className="flex flex-col w-full min-w-0">
                                                <div className="flex items-center gap-2 w-full">
                                                    <div className="shrink-0 w-14"></div>
                                                    <div className="flex-1 min-w-0">
                                                        <input
                                                            type="text"
                                                            placeholder="NAME_OF_VARIABLE"
                                                            value={row.key}
                                                            onChange={(e) => updateNewRow(row.id, 'key', e.target.value.toUpperCase())}
                                                            onPaste={handlePaste}
                                                            className={`w-full bg-theme-bg-primary border rounded px-3 py-1.5 text-sm font-mono text-theme-text-primary placeholder:text-zinc-600 focus:outline-none ${keyError ? 'border-red-500/50 focus:border-red-500' : 'border-theme-border-primary/10 focus:border-[#a78bfa]'}`}
                                                        />
                                                    </div>
                                                </div>
                                                {keyError && <div className="text-red-400 text-xs mt-1.5 flex items-center gap-1">⚠ {keyError}</div>}
                                            </div>
                                            <div className="relative w-full min-w-0">
                                                <textarea
                                                    placeholder="value"
                                                    value={row.value}
                                                    onChange={(e) => updateNewRow(row.id, 'value', e.target.value)}
                                                    onPaste={handlePaste}
                                                    rows={row.value ? row.value.replace(/\\n/g, '\n').split('\n').length : 1}
                                                    className="w-full bg-theme-bg-primary border border-theme-border-primary/10 rounded px-3 py-1.5 text-sm font-mono text-theme-text-primary placeholder:text-zinc-600 focus:outline-none focus:border-[#a78bfa] resize-none break-all"
                                                />
                                            </div>
                                            <div className="flex items-center justify-end gap-3 w-28 pt-1.5">
                                                <div className="relative">
                                                    <button
                                                        onClick={() => setActiveMenuId(activeMenuId === row.id ? null : row.id)}
                                                        className="text-theme-text-disabled hover:text-theme-text-primary p-1"
                                                    >
                                                        <MoreHorizontal className="w-4 h-4" />
                                                    </button>

                                                    <AnimatePresence>
                                                        {activeMenuId === row.id && (
                                                            <>
                                                                <div
                                                                    className="fixed inset-0 z-40"
                                                                    onClick={() => setActiveMenuId(null)}
                                                                />
                                                                <motion.div
                                                                    initial={{ opacity: 0, scale: 0.95 }}
                                                                    animate={{ opacity: 1, scale: 1 }}
                                                                    exit={{ opacity: 0, scale: 0.95 }}
                                                                    className="absolute right-0 top-full mt-1 w-36 bg-theme-bg-primary border border-theme-border-primary/10 rounded-lg shadow-xl overflow-hidden z-50 py-1"
                                                                >
                                                                    {!showNote && (
                                                                        <button
                                                                            onClick={() => { updateNewRow(row.id, 'forceShowNote', true); setActiveMenuId(null); }}
                                                                            className="w-full text-left px-4 py-2 text-sm text-theme-text-secondary hover:bg-theme-border-primary/5 transition-colors"
                                                                        >
                                                                            Add Note
                                                                        </button>
                                                                    )}
                                                                    {showNote && (
                                                                        <button
                                                                            onClick={() => {
                                                                                updateNewRow(row.id, 'description', '');
                                                                                updateNewRow(row.id, 'forceShowNote', false);
                                                                                setActiveMenuId(null);
                                                                            }}
                                                                            className="w-full text-left px-4 py-2 text-sm text-theme-text-secondary hover:bg-theme-border-primary/5 transition-colors"
                                                                        >
                                                                            Delete Note
                                                                        </button>
                                                                    )}
                                                                    <button
                                                                        onClick={() => { handleRemoveNewRow(row.id); setActiveMenuId(null); }}
                                                                        className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                                                                    >
                                                                        Delete
                                                                    </button>
                                                                </motion.div>
                                                            </>
                                                        )}
                                                    </AnimatePresence>
                                                </div>
                                            </div>
                                        </div>
                                        {showNote && (
                                            <div className="mt-1 flex flex-col gap-1 w-full">
                                                <span className="text-xs text-theme-text-muted ml-1">Note</span>
                                                <div className="flex gap-2 items-start">
                                                    <textarea
                                                        value={row.description || ''}
                                                        onChange={(e) => updateNewRow(row.id, 'description', e.target.value)}
                                                        placeholder="Add a note about this variable..."
                                                        rows={1}
                                                        className="flex-1 bg-transparent border border-transparent hover:border-theme-border-primary/10 rounded px-3 py-1.5 text-sm text-theme-text-secondary placeholder:text-zinc-600 focus:outline-none focus:border-theme-border-primary/20 resize-none transition-colors"
                                                    />
                                                    <button
                                                        onClick={handleSave}
                                                        disabled={saving}
                                                        className="px-3 py-1.5 text-xs font-medium bg-white text-black hover:bg-gray-100 rounded transition-colors disabled:opacity-50 flex-shrink-0"
                                                    >
                                                        {saving ? 'Saving...' : 'Save'}
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    </div>
                </div>
            )}

            {/* Action Bar when adding */}
            <AnimatePresence>
                {(isAdding || Object.keys(editingRows).length > 0) && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="p-6 border-t border-theme-border-primary/10 flex justify-between items-center bg-theme-bg-primary"
                    >
                        <div className="flex relative">
                            <div className="flex border border-theme-border-primary/10 rounded overflow-hidden bg-theme-border-primary/5">
                                <button
                                    onClick={handleAddRow}
                                    className="flex items-center gap-2 px-4 py-1.5 text-sm font-medium hover:bg-white/10 transition-colors"
                                >
                                    <Plus className="w-4 h-4" /> Add variable
                                </button>
                                <div className="w-[1px] bg-white/10" />
                                <button
                                    onClick={() => setIsBottomAddMenuOpen(!isBottomAddMenuOpen)}
                                    className="px-2 py-1.5 hover:bg-white/10 transition-colors"
                                >
                                    <ChevronDown className="w-4 h-4" />
                                </button>
                            </div>

                            <AnimatePresence>
                                {isBottomAddMenuOpen && (
                                    <>
                                        <div className="fixed inset-0 z-40" onClick={() => setIsBottomAddMenuOpen(false)} />
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0.95, y: -5 }}
                                            animate={{ opacity: 1, scale: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 0.95, y: -5 }}
                                            className="absolute left-0 bottom-full mb-2 w-48 bg-theme-bg-primary border border-theme-border-primary/10 rounded-lg shadow-xl z-50 py-1"
                                        >
                                            <button
                                                onClick={handleGenerateSecret}
                                                className="w-full text-left px-4 py-2 text-sm text-theme-text-primary hover:bg-theme-border-primary/5 transition-colors"
                                            >
                                                Generate secret
                                            </button>
                                            <button
                                                onClick={() => { setIsBottomAddMenuOpen(false); setIsEnvModalOpen(true); }}
                                                className="w-full text-left px-4 py-2 text-sm text-theme-text-primary hover:bg-theme-border-primary/5 transition-colors"
                                            >
                                                Import from .env
                                            </button>
                                        </motion.div>
                                    </>
                                )}
                            </AnimatePresence>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="flex rounded overflow-hidden">
                                <button
                                    onClick={handleSave}
                                    disabled={saving}
                                    className="px-4 py-1.5 text-sm font-medium text-black bg-white hover:opacity-90 transition-colors disabled:opacity-50"
                                >
                                    {saving ? 'Saving...' : 'Save variables'}
                                </button>
                                <div className="w-[1px] bg-theme-bg-primary/20" />
                                <button className="px-2 py-1.5 text-black bg-white hover:opacity-90 transition-colors">
                                    <ChevronDown className="w-4 h-4" />
                                </button>
                            </div>
                            <button
                                onClick={() => { setIsAdding(false); setNewRows([]); setEditingRows({}); setEditingNoteState({}); }}
                                className="px-4 py-1.5 text-sm font-medium border border-theme-border-primary/10 rounded hover:bg-theme-border-primary/5 transition-colors"
                            >
                                Cancel
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default VariablesSection;
