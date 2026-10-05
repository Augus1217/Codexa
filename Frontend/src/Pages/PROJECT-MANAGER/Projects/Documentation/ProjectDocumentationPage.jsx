import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import BASE_URL from '../../../auth/baseURL';
import { 
    Folder, 
    FileText, 
    Plus, 
    MoreVertical, 
    Edit2, 
    Trash2, 
    Download,
    Save,
    X,
    FolderPlus,
    FilePlus,
    ChevronRight,
    ChevronDown,
    Clock,
    Loader
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSanitize from 'rehype-sanitize';
import rehypeRaw from 'rehype-raw';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import MermaidViewer from './MermaidViewer';

const ProjectDocumentationPage = ({ teamId, projectId, myRole }) => {
    const [nodes, setNodes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeDocumentId, setActiveDocumentId] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    
    // UI States
    const [expandedFolders, setExpandedFolders] = useState({});
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [createType, setCreateType] = useState('document'); // 'document' or 'folder'
    const [createParentId, setCreateParentId] = useState(null);
    const [newItemName, setNewItemName] = useState('');
    
    const [showRenameModal, setShowRenameModal] = useState(false);
    const [nodeToRename, setNodeToRename] = useState(null);
    const [renameValue, setRenameValue] = useState('');
    
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [nodeToDelete, setNodeToDelete] = useState(null);

    // Active Document States
    const [documentContent, setDocumentContent] = useState('');
    const [editContent, setEditContent] = useState('');
    const [documentSaving, setDocumentSaving] = useState(false);
    const [exportingPdf, setExportingPdf] = useState(false);
    const [revisions, setRevisions] = useState([]);
    const [showRevisions, setShowRevisions] = useState(false);

    const isPersonal = !teamId || teamId === 'null';
    const normalizedRole = typeof myRole === 'string' ? myRole.toLowerCase() : '';
    const canEdit = isPersonal || normalizedRole === 'admin' || normalizedRole === 'leader';
    const basePath = isPersonal ? `/personal-projects/${projectId}/docs` : `/teams/${teamId}/projects/${projectId}/docs`;

    const [suggestions, setSuggestions] = useState([]);
    const [isSyncing, setIsSyncing] = useState(false);

    useEffect(() => {
        fetchNodes();
        if (canEdit) fetchSuggestions();
    }, [projectId]);

    useEffect(() => {
        let interval;
        const checkSyncStatus = async () => {
            try {
                const res = await axios.get(`${BASE_URL}${basePath.replace('/docs', '')}/sync-status`, { withCredentials: true });
                setIsSyncing(res.data.isSyncing);
                if (!res.data.isSyncing && isSyncing) {
                    // Just finished syncing, fetch suggestions
                    fetchSuggestions();
                }
            } catch (err) {
                console.error("Failed to fetch sync status", err);
            }
        };

        if (canEdit) {
            checkSyncStatus();
            interval = setInterval(checkSyncStatus, 5000);
        }

        return () => clearInterval(interval);
    }, [projectId, basePath, canEdit, isSyncing]);

    const fetchSuggestions = async () => {
        try {
            const res = await axios.get(`${BASE_URL}${basePath}/suggestions`, { withCredentials: true });
            setSuggestions(res.data.suggestions || []);
        } catch (err) {
            console.error('Failed to fetch suggestions', err);
        }
    };

    const handleActionSuggestion = async (suggestionId, action, targetNodeId = null) => {
        try {
            const res = await axios.post(`${BASE_URL}${basePath}/suggestions/${suggestionId}/action`, {
                action, targetNodeId
            }, { withCredentials: true });
            
            if (res.data.node && (action === 'import' || action === 'append')) {
                fetchNodes();
            }
            
            setSuggestions(suggestions.filter(s => s._id !== suggestionId));
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to action suggestion');
        }
    };

    const fetchNodes = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`${BASE_URL}${basePath}`, { withCredentials: true });
            setNodes(res.data.nodes || []);
        } catch (err) {
            setError('Failed to fetch documentation.');
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        if (!newItemName.trim()) return;
        try {
            const endpoint = `${BASE_URL}${basePath}/${createType === 'folder' ? 'folders' : 'documents'}`;
            const res = await axios.post(endpoint, {
                name: newItemName,
                parentId: createParentId
            }, { withCredentials: true });
            
            setNodes([...nodes, res.data.node]);
            setShowCreateModal(false);
            setNewItemName('');
            
            if (createType === 'document') {
                handleSelectDocument(res.data.node);
                if (canEdit) setIsEditing(true);
            }
            if (createParentId) {
                setExpandedFolders(prev => ({ ...prev, [createParentId]: true }));
            }
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to create');
        }
    };

    const handleRename = async (e) => {
        e.preventDefault();
        if (!renameValue.trim() || !nodeToRename) return;
        try {
            const res = await axios.patch(`${BASE_URL}${basePath}/${nodeToRename._id}`, {
                name: renameValue
            }, { withCredentials: true });
            
            setNodes(nodes.map(n => n._id === nodeToRename._id ? res.data.node : n));
            setShowRenameModal(false);
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to rename');
        }
    };

    const handleDelete = async () => {
        if (!nodeToDelete) return;
        try {
            await axios.delete(`${BASE_URL}${basePath}/${nodeToDelete._id}`, { withCredentials: true });
            setNodes(nodes.filter(n => 
                n._id !== nodeToDelete._id && 
                !(n.path && n.path.startsWith(nodeToDelete.path ? `${nodeToDelete.path}/${nodeToDelete.slug}` : nodeToDelete.slug))
            ));
            setShowDeleteModal(false);
            if (activeDocumentId === nodeToDelete._id || 
                (nodeToDelete.type === 'folder' && activeDocumentId && nodes.find(n => n._id === activeDocumentId)?.path?.startsWith(nodeToDelete.slug))) {
                setActiveDocumentId(null);
            }
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to delete');
        }
    };

    const handleSelectDocument = (doc) => {
        if (doc.type !== 'document') return;
        setActiveDocumentId(doc._id);
        setDocumentContent(doc.content || '');
        setEditContent(doc.content || '');
        setIsEditing(false);
        setShowRevisions(false);
    };

    const handleSaveDocument = async () => {
        if (!activeDocumentId) return;
        setDocumentSaving(true);
        try {
            const res = await axios.patch(`${BASE_URL}${basePath}/${activeDocumentId}`, {
                content: editContent
            }, { withCredentials: true });
            
            setDocumentContent(editContent);
            setNodes(nodes.map(n => n._id === activeDocumentId ? res.data.node : n));
            setIsEditing(false);
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to save document');
        } finally {
            setDocumentSaving(false);
        }
    };

    const fetchRevisions = async () => {
        if (!activeDocumentId) return;
        try {
            const res = await axios.get(`${BASE_URL}${basePath}/${activeDocumentId}/revisions`, { withCredentials: true });
            setRevisions(res.data.revisions || []);
            setShowRevisions(true);
        } catch (err) {
            alert('Failed to fetch revisions');
        }
    };

    const handleExportPdf = async () => {
        if (!activeDocumentId) return;
        setExportingPdf(true);
        try {
            const res = await axios.get(`${BASE_URL}${basePath}/${activeDocumentId}/export`, { 
                withCredentials: true,
                responseType: 'blob' 
            });
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement('a');
            link.href = url;
            const docName = nodes.find(n => n._id === activeDocumentId)?.name || 'document';
            link.setAttribute('download', `${docName}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            alert('Failed to export PDF');
        } finally {
            setExportingPdf(false);
        }
    };

    const toggleFolder = (folderId, e) => {
        e.stopPropagation();
        setExpandedFolders(prev => ({ ...prev, [folderId]: !prev[folderId] }));
    };

    const openCreate = (type, parentId = null, e = null) => {
        if (e) e.stopPropagation();
        setCreateType(type);
        setCreateParentId(parentId);
        setNewItemName('');
        setShowCreateModal(true);
    };

    const openRename = (node, e) => {
        e.stopPropagation();
        setNodeToRename(node);
        setRenameValue(node.name);
        setShowRenameModal(true);
    };

    const openDelete = (node, e) => {
        e.stopPropagation();
        setNodeToDelete(node);
        setShowDeleteModal(true);
    };

    const renderTree = (parentId = null, level = 0) => {
        const children = nodes.filter(n => n.parentId === parentId);
        if (children.length === 0) return null;

        return (
            <div className={`space-y-1 ${level > 0 ? 'ml-4 border-l border-theme-border-primary/10 pl-2 mt-1' : ''}`}>
                {children.map(node => (
                    <div key={node._id} className="relative group">
                        <div 
                            className={`flex items-center justify-between px-2 py-1.5 rounded-lg cursor-pointer transition-colors ${activeDocumentId === node._id ? 'bg-theme-bg-secondary text-theme-text-primary' : 'hover:bg-theme-bg-tertiary text-theme-text-secondary'}`}
                            onClick={() => node.type === 'document' ? handleSelectDocument(node) : toggleFolder(node._id, {stopPropagation:()=>{}})}
                        >
                            <div className="flex items-center gap-2 truncate pr-4">
                                {node.type === 'folder' ? (
                                    <button onClick={(e) => toggleFolder(node._id, e)} className="p-0.5 hover:bg-theme-bg-secondary rounded">
                                        {expandedFolders[node._id] ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                    </button>
                                ) : (
                                    <span className="w-4" /> // Spacing for alignment
                                )}
                                {node.type === 'folder' ? <Folder size={14} className="text-blue-400 shrink-0" /> : <FileText size={14} className="text-emerald-400 shrink-0" />}
                                <span className="text-sm font-medium truncate">{node.name}</span>
                            </div>

                            {/* Actions Dropdown Trigger (Hover) */}
                            {canEdit && (
                                <div className="absolute right-2 opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
                                    {node.type === 'folder' && (
                                        <button onClick={(e) => openCreate('document', node._id, e)} className="p-1 hover:text-white hover:bg-theme-bg-secondary rounded transition-colors" title="New Document">
                                            <FilePlus size={12} />
                                        </button>
                                    )}
                                    <div className="relative group/menu">
                                        <button className="p-1 hover:text-white hover:bg-theme-bg-secondary rounded transition-colors" title="More">
                                            <MoreVertical size={12} />
                                        </button>
                                        <div className="absolute right-0 top-full mt-1 w-32 bg-theme-bg-primary border border-white/[0.08] rounded-lg shadow-2xl py-1 hidden group-hover/menu:block z-50">
                                            <button onClick={(e) => openRename(node, e)} className="w-full text-left px-3 py-1.5 text-xs text-theme-text-primary hover:bg-theme-bg-secondary flex items-center gap-2">
                                                <Edit2 size={12} /> Rename
                                            </button>
                                            <button onClick={(e) => openDelete(node, e)} className="w-full text-left px-3 py-1.5 text-xs text-red-400 hover:bg-theme-bg-secondary flex items-center gap-2">
                                                <Trash2 size={12} /> Delete
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                        {node.type === 'folder' && expandedFolders[node._id] && renderTree(node._id, level + 1)}
                    </div>
                ))}
            </div>
        );
    };

    const activeNode = nodes.find(n => n._id === activeDocumentId);

    if (loading) return <div className="p-8 text-center text-theme-text-disabled animate-pulse">Loading documentation...</div>;
    if (error) return <div className="p-8 text-center text-red-400">{error}</div>;

    return (
        <div className="flex h-full w-full overflow-hidden bg-theme-bg-primary rounded-b-xl">
            {/* Sidebar */}
            <div className="w-64 shrink-0 flex flex-col border-r border-theme-border-primary/10 bg-theme-bg-secondary/20">
                <div className="p-4 border-b border-theme-border-primary/10 flex items-center justify-between">
                    <h3 className="font-bold text-sm text-theme-text-primary">Docs</h3>
                    {canEdit && (
                        <div className="flex gap-1">
                            <button onClick={() => openCreate('folder')} className="p-1.5 text-theme-text-muted hover:text-theme-text-primary hover:bg-theme-bg-tertiary rounded-lg transition-colors" title="New Folder">
                                <FolderPlus size={16} />
                            </button>
                            <button onClick={() => openCreate('document')} className="p-1.5 text-theme-text-muted hover:text-theme-text-primary hover:bg-theme-bg-tertiary rounded-lg transition-colors" title="New Document">
                                <FilePlus size={16} />
                            </button>
                        </div>
                    )}
                </div>
                <div className="flex-1 overflow-y-auto p-2 scrollbar-thin scrollbar-thumb-theme-border-primary/20">
                    {nodes.filter(n => !n.parentId).length === 0 ? (
                        <div className="text-xs text-center text-theme-text-disabled py-8 px-4">
                            No documentation yet.<br/>{canEdit ? 'Create a folder or document to get started.' : ''}
                        </div>
                    ) : (
                        renderTree(null)
                    )}
                </div>
                
                {/* Suggestions Section */}
                {suggestions.length > 0 && canEdit && (
                    <div className="border-t border-theme-border-primary/10 bg-theme-bg-secondary/30 p-3">
                        <h4 className="text-xs font-bold text-theme-text-primary mb-2 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                            Discovered Markdown
                        </h4>
                        <div className="space-y-2 max-h-48 overflow-y-auto pr-1 scrollbar-thin">
                            {suggestions.map(s => (
                                <div key={s._id} className="bg-theme-bg-primary border border-theme-border-primary/10 rounded-lg p-2 text-xs">
                                    <div className="font-semibold text-theme-text-primary truncate mb-1" title={s.path}>{s.path}</div>
                                    <div className="flex gap-1 flex-wrap">
                                        <button onClick={() => handleActionSuggestion(s._id, 'import')} className="px-2 py-1 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 rounded transition-colors" title="Import as new document">
                                            Import
                                        </button>
                                        <button onClick={() => handleActionSuggestion(s._id, 'ignore')} className="px-2 py-1 bg-theme-bg-secondary text-theme-text-secondary hover:text-white rounded transition-colors">
                                            Ignore
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Syncing Loader */}
                {isSyncing && (
                    <div className="border-t border-theme-border-primary/10 bg-theme-bg-secondary/20 p-4 shrink-0 flex items-center justify-center gap-2 text-xs text-theme-text-muted">
                        <Loader className="w-4 h-4 animate-spin text-emerald-400" />
                        Analyzing Repository...
                    </div>
                )}
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0 bg-theme-bg-primary relative">
                {activeDocumentId && activeNode ? (
                    <>
                        {/* Toolbar */}
                        <div className="h-14 border-b border-theme-border-primary/10 flex items-center justify-between px-6 shrink-0 bg-theme-bg-primary z-10">
                            <div className="flex items-center gap-3 min-w-0">
                                <FileText size={18} className="text-emerald-400 shrink-0" />
                                <h2 className="font-bold text-theme-text-primary truncate">{activeNode.name}</h2>
                                {activeNode.currentRevision > 1 && (
                                    <span className="text-[10px] bg-theme-bg-secondary px-2 py-0.5 rounded-full text-theme-text-muted border border-white/[0.05]">
                                        v{activeNode.currentRevision}
                                    </span>
                                )}
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                                {canEdit && !isEditing && (
                                    <button onClick={fetchRevisions} className={`p-2 rounded-lg transition-colors flex items-center gap-2 text-xs font-semibold border ${showRevisions ? 'bg-theme-bg-secondary text-theme-text-primary border-white/[0.1]' : 'text-theme-text-muted hover:text-theme-text-primary hover:bg-theme-bg-secondary border-transparent'}`}>
                                        <Clock size={14} /> History
                                    </button>
                                )}
                                <button onClick={handleExportPdf} disabled={exportingPdf} className="p-2 text-theme-text-muted hover:text-theme-text-primary hover:bg-theme-bg-secondary rounded-lg transition-colors flex items-center gap-2 text-xs font-semibold">
                                    <Download size={14} /> {exportingPdf ? 'Exporting...' : 'PDF'}
                                </button>
                                {canEdit && (
                                    isEditing ? (
                                        <>
                                            <button onClick={() => { setIsEditing(false); setEditContent(documentContent); }} className="px-3 py-1.5 text-xs font-bold text-theme-text-secondary hover:text-theme-text-primary transition-colors">
                                                Cancel
                                            </button>
                                            <button onClick={handleSaveDocument} disabled={documentSaving} className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors">
                                                <Save size={14} /> {documentSaving ? 'Saving...' : 'Save'}
                                            </button>
                                        </>
                                    ) : (
                                        <button onClick={() => { setIsEditing(true); setShowRevisions(false); }} className="px-3 py-1.5 bg-theme-text-primary text-theme-bg-primary text-xs font-bold rounded-lg flex items-center gap-1.5 hover:opacity-90 transition-opacity">
                                            <Edit2 size={14} /> Edit
                                        </button>
                                    )
                                )}
                            </div>
                        </div>

                        {/* Editor/Viewer Area */}
                        <div className="flex-1 overflow-hidden relative">
                            {showRevisions ? (
                                <div className="absolute inset-0 bg-theme-bg-primary z-20 flex flex-col">
                                    <div className="p-4 border-b border-theme-border-primary/10 flex justify-between items-center bg-theme-bg-secondary/30">
                                        <h3 className="font-bold text-sm">Revision History</h3>
                                        <button onClick={() => setShowRevisions(false)} className="p-1 text-theme-text-muted hover:text-white"><X size={16}/></button>
                                    </div>
                                    <div className="flex-1 overflow-y-auto p-4 space-y-3">
                                        {revisions.map(rev => (
                                            <div key={rev._id} className="p-3 bg-theme-bg-secondary rounded-xl border border-white/[0.05] flex justify-between items-start">
                                                <div>
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <span className="font-bold text-sm">v{rev.revisionNumber}</span>
                                                        <span className="text-xs text-theme-text-muted">{new Date(rev.createdAt).toLocaleString()}</span>
                                                    </div>
                                                    <p className="text-xs text-theme-text-secondary">{rev.summary}</p>
                                                    <div className="text-[10px] text-theme-text-muted mt-2">By {rev.createdBy?.firstName} {rev.createdBy?.lastName}</div>
                                                </div>
                                                <button onClick={() => {
                                                    setEditContent(rev.content);
                                                    setIsEditing(true);
                                                    setShowRevisions(false);
                                                }} className="text-xs font-semibold text-blue-400 hover:text-blue-300">
                                                    Restore this version
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ) : isEditing ? (
                                <div className="flex h-full">
                                    <div className="w-1/2 border-r border-theme-border-primary/10 flex flex-col h-full bg-[#1e1e1e]">
                                        <div className="text-xs text-theme-text-muted px-4 py-2 border-b border-white/[0.05] font-mono">Markdown Editor</div>
                                        <textarea
                                            value={editContent}
                                            onChange={(e) => setEditContent(e.target.value)}
                                            className="flex-1 w-full p-6 bg-transparent text-gray-300 font-mono text-sm resize-none focus:outline-none scrollbar-thin"
                                            placeholder="# Document Title..."
                                        />
                                    </div>
                                    <div className="w-1/2 flex flex-col h-full bg-theme-bg-primary">
                                        <div className="text-xs text-theme-text-muted px-4 py-2 border-b border-white/[0.05] font-mono">Live Preview</div>
                                        <div className="flex-1 overflow-y-auto p-8 prose prose-invert max-w-none scrollbar-thin">
                                            <ReactMarkdown 
                                                remarkPlugins={[remarkGfm]}
                                                rehypePlugins={[rehypeRaw, rehypeSanitize]}
                                                components={{
                                                    code({node, inline, className, children, ...props}) {
                                                        const match = /language-(\w+)/.exec(className || '');
                                                        if (!inline && match && match[1] === 'mermaid') {
                                                            return <MermaidViewer code={String(children).replace(/\n$/, '')} />;
                                                        }
                                                        return !inline && match ? (
                                                        <SyntaxHighlighter
                                                            children={String(children).replace(/\n$/, '')}
                                                            style={vscDarkPlus}
                                                            language={match[1]}
                                                            PreTag="div"
                                                            {...props}
                                                        />
                                                        ) : (
                                                        <code className={className} {...props}>
                                                            {children}
                                                        </code>
                                                        )
                                                    }
                                                }}
                                            >
                                                {editContent || '*Empty document*'}
                                            </ReactMarkdown>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="h-full overflow-y-auto p-8 md:p-12 lg:px-24 scrollbar-thin flex justify-center">
                                    <div className="w-full max-w-4xl prose prose-invert prose-emerald">
                                        <ReactMarkdown 
                                            remarkPlugins={[remarkGfm]}
                                            rehypePlugins={[rehypeRaw, rehypeSanitize]}
                                            components={{
                                                code({node, inline, className, children, ...props}) {
                                                    const match = /language-(\w+)/.exec(className || '');
                                                    if (!inline && match && match[1] === 'mermaid') {
                                                        return <MermaidViewer code={String(children).replace(/\n$/, '')} />;
                                                    }
                                                    return !inline && match ? (
                                                    <SyntaxHighlighter
                                                        children={String(children).replace(/\n$/, '')}
                                                        style={vscDarkPlus}
                                                        language={match[1]}
                                                        PreTag="div"
                                                        {...props}
                                                    />
                                                    ) : (
                                                    <code className={className} {...props}>
                                                        {children}
                                                    </code>
                                                    )
                                                }
                                            }}
                                        >
                                            {documentContent || '*Empty document*'}
                                        </ReactMarkdown>
                                    </div>
                                </div>
                            )}
                        </div>
                    </>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-theme-text-disabled">
                        <FileText size={64} className="mb-6 opacity-20" />
                        {nodes.length === 0 && canEdit ? (
                            <>
                                <h3 className="text-2xl font-bold text-theme-text-primary mb-2">Welcome to Documentation</h3>
                                <p className="text-sm text-theme-text-secondary mb-8 max-w-md text-center">
                                    Start building your project's knowledge base. Create folders to organize your documents, or jump right in and write your first document.
                                </p>
                                <div className="flex gap-4">
                                    <button onClick={() => openCreate('folder')} className="px-6 py-3 bg-theme-bg-secondary hover:bg-theme-bg-tertiary text-theme-text-primary font-bold rounded-xl flex items-center gap-2 transition-colors border border-theme-border-primary/10 shadow-lg">
                                        <FolderPlus size={18} className="text-blue-400" />
                                        Create Folder
                                    </button>
                                    <button onClick={() => openCreate('document')} className="px-6 py-3 bg-theme-text-primary hover:opacity-90 text-theme-bg-primary font-bold rounded-xl flex items-center gap-2 transition-opacity shadow-lg">
                                        <FilePlus size={18} />
                                        Create Document
                                    </button>
                                </div>
                            </>
                        ) : canEdit ? (
                            <>
                                <p className="font-bold text-xl text-theme-text-primary mb-2">No document selected</p>
                                <p className="text-sm text-theme-text-secondary mb-8">Select a document from the sidebar to view or edit, or create a new one.</p>
                                <div className="flex gap-4">
                                    <button onClick={() => openCreate('folder')} className="px-5 py-2.5 bg-theme-bg-secondary hover:bg-theme-bg-tertiary text-theme-text-primary font-bold rounded-xl flex items-center gap-2 transition-colors border border-theme-border-primary/10 text-sm">
                                        <FolderPlus size={16} className="text-blue-400" />
                                        New Folder
                                    </button>
                                    <button onClick={() => openCreate('document')} className="px-5 py-2.5 bg-theme-text-primary hover:opacity-90 text-theme-bg-primary font-bold rounded-xl flex items-center gap-2 transition-opacity text-sm">
                                        <FilePlus size={16} />
                                        New Document
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <p className="font-bold text-xl text-theme-text-primary mb-2">No document selected</p>
                                <p className="text-sm mt-1">Select a document from the sidebar to read.</p>
                            </>
                        )}
                    </div>
                )}
            </div>

            {/* Modals */}
            {showCreateModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-theme-bg-primary border border-theme-border-primary/20 p-6 rounded-2xl w-full max-w-md shadow-2xl">
                        <h2 className="text-xl font-bold mb-4">Create New {createType === 'folder' ? 'Folder' : 'Document'}</h2>
                        <form onSubmit={handleCreate}>
                            <input
                                autoFocus
                                type="text"
                                value={newItemName}
                                onChange={e => setNewItemName(e.target.value)}
                                placeholder="Name"
                                className="w-full bg-theme-bg-secondary border border-theme-border-primary/10 rounded-xl px-4 py-2 mb-6 focus:outline-none focus:border-white/[0.2]"
                            />
                            <div className="flex justify-end gap-3">
                                <button type="button" onClick={() => setShowCreateModal(false)} className="px-4 py-2 text-sm font-semibold hover:bg-theme-bg-secondary rounded-xl transition-colors">Cancel</button>
                                <button type="submit" disabled={!newItemName.trim()} className="px-4 py-2 text-sm font-bold bg-theme-text-primary text-theme-bg-primary rounded-xl disabled:opacity-50 transition-colors">Create</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showRenameModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-theme-bg-primary border border-theme-border-primary/20 p-6 rounded-2xl w-full max-w-md shadow-2xl">
                        <h2 className="text-xl font-bold mb-4">Rename {nodeToRename?.type}</h2>
                        <form onSubmit={handleRename}>
                            <input
                                autoFocus
                                type="text"
                                value={renameValue}
                                onChange={e => setRenameValue(e.target.value)}
                                className="w-full bg-theme-bg-secondary border border-theme-border-primary/10 rounded-xl px-4 py-2 mb-6 focus:outline-none focus:border-white/[0.2]"
                            />
                            <div className="flex justify-end gap-3">
                                <button type="button" onClick={() => setShowRenameModal(false)} className="px-4 py-2 text-sm font-semibold hover:bg-theme-bg-secondary rounded-xl transition-colors">Cancel</button>
                                <button type="submit" disabled={!renameValue.trim() || renameValue === nodeToRename?.name} className="px-4 py-2 text-sm font-bold bg-theme-text-primary text-theme-bg-primary rounded-xl disabled:opacity-50 transition-colors">Save</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showDeleteModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-theme-bg-primary border border-red-500/20 p-6 rounded-2xl w-full max-w-md shadow-2xl">
                        <h2 className="text-xl font-bold mb-2 text-red-400">Delete {nodeToDelete?.type}?</h2>
                        <p className="text-sm text-theme-text-secondary mb-6">
                            Are you sure you want to delete <span className="font-bold text-white">{nodeToDelete?.name}</span>?
                            {nodeToDelete?.type === 'folder' && ' This will also delete all documents and folders inside it.'}
                        </p>
                        <div className="flex justify-end gap-3">
                            <button onClick={() => setShowDeleteModal(false)} className="px-4 py-2 text-sm font-semibold hover:bg-theme-bg-secondary rounded-xl transition-colors">Cancel</button>
                            <button onClick={handleDelete} className="px-4 py-2 text-sm font-bold bg-red-500 hover:bg-red-600 text-white rounded-xl transition-colors">Delete</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProjectDocumentationPage;
