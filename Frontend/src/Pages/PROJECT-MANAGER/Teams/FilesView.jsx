import React, { useState, useMemo } from 'react';
import { FileCode, Folder, FolderOpen, ChevronRight, ChevronDown, Search, FileJson, FileText, Settings, ShieldAlert, Cpu } from 'lucide-react';

// Icon mapper based on file category/name
const getFileIcon = (file) => {
  if (file.type === 'dir') return <Folder className="w-4 h-4 text-blue-400" />;
  if (file.category === 'config') return <Settings className="w-4 h-4 text-gray-400" />;
  if (file.category === 'documentation') return <FileText className="w-4 h-4 text-blue-300" />;
  if (file.category === 'infrastructure') return <Cpu className="w-4 h-4 text-amber-400" />;
  if (file.category === 'dependency') return <FileJson className="w-4 h-4 text-green-400" />;
  if (file.category === 'test') return <ShieldAlert className="w-4 h-4 text-red-400" />;
  return <FileCode className="w-4 h-4 text-theme-text-secondary" />;
};

// Recursive Tree Node Component
const TreeNode = ({ node, level = 0, searchTerm }) => {
  const [isOpen, setIsOpen] = useState(level < 1 || (searchTerm && searchTerm.length > 0));
  
  const hasChildren = node.children && node.children.length > 0;
  
  const isMatch = searchTerm && node.name.toLowerCase().includes(searchTerm.toLowerCase());
  const shouldShow = !searchTerm || isMatch || (hasChildren && node.children.some(c => c.matchesSearch));

  if (!shouldShow && searchTerm) return null;

  return (
    <div className="flex flex-col">
      <div 
        className={`flex items-center py-1.5 px-2 hover:bg-theme-bg-secondary rounded cursor-pointer group ${isMatch ? 'bg-theme-bg-secondary/50' : ''}`}
        style={{ paddingLeft: `${level * 16 + 8}px` }}
        onClick={() => hasChildren && setIsOpen(!isOpen)}
      >
        <div className="w-4 h-4 mr-1 flex items-center justify-center">
          {hasChildren && (
            isOpen ? <ChevronDown className="w-3 h-3 text-theme-text-muted" /> : <ChevronRight className="w-3 h-3 text-theme-text-muted" />
          )}
        </div>
        
        {hasChildren ? (
          isOpen ? <FolderOpen className="w-4 h-4 text-blue-400 mr-2" /> : <Folder className="w-4 h-4 text-blue-400 mr-2" />
        ) : (
          <div className="mr-2">{getFileIcon(node)}</div>
        )}
        
        <span className={`text-sm ${hasChildren ? 'text-theme-text-primary font-medium' : 'text-theme-text-secondary'} truncate`}>
          {node.name}
        </span>

        {!hasChildren && node.size > 0 && (
          <span className="ml-auto text-[10px] text-theme-text-muted opacity-0 group-hover:opacity-100 transition-opacity">
            {(node.size / 1024).toFixed(1)} KB
          </span>
        )}
      </div>
      
      {hasChildren && isOpen && (
        <div className="flex flex-col">
          {node.children.map((child, idx) => (
            <TreeNode key={idx} node={child} level={level + 1} searchTerm={searchTerm} />
          ))}
        </div>
      )}
    </div>
  );
};

const FilesView = ({ files = [], modules = [] }) => {
  const [searchTerm, setSearchTerm] = useState('');

  // Build tree from flat paths
  const tree = useMemo(() => {
    if (!files || files.length === 0) return [];
    
    const root = { name: 'root', children: [], type: 'dir', path: '' };
    
    // Sort files to ensure directories come before files
    const sortedFiles = [...files].sort((a, b) => {
      if (a.type !== b.type) return a.type === 'dir' ? -1 : 1;
      return a.path.localeCompare(b.path);
    });

    // Helper to mark matches recursively
    const markMatches = (node, term) => {
      let isMatch = node.name.toLowerCase().includes(term);
      let childMatches = false;
      if (node.children) {
        for (const child of node.children) {
          if (markMatches(child, term)) childMatches = true;
        }
      }
      node.matchesSearch = isMatch || childMatches;
      return node.matchesSearch;
    };

    sortedFiles.forEach(file => {
      const parts = file.path.split('/');
      let current = root;
      
      for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        const isLast = i === parts.length - 1;
        
        let child = current.children.find(c => c.name === part);
        if (!child) {
          child = {
            name: part,
            path: parts.slice(0, i + 1).join('/'),
            type: isLast ? file.type : 'dir',
            size: isLast ? file.size : 0,
            category: isLast ? file.category : null,
            children: []
          };
          current.children.push(child);
        }
        current = child;
      }
    });

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      root.children.forEach(c => markMatches(c, term));
    }

    return root.children;
  }, [files, searchTerm]);

  return (
    <div className="flex flex-col h-full absolute inset-0 bg-theme-bg-primary">
      {/* Header */}
      <div className="p-4 border-b border-theme-border-primary/10 bg-theme-bg-secondary/50">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-text-muted" />
          <input
            type="text"
            placeholder="Search files and directories..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-theme-bg-primary border border-theme-border-primary/20 rounded-lg text-sm text-theme-text-primary focus:outline-none focus:border-theme-text-primary transition-colors"
          />
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Tree */}
        <div className="flex-1 overflow-y-auto scrollbar-none p-2 border-r border-theme-border-primary/10">
          {tree.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-theme-text-muted py-10">
              <FolderOpen className="w-8 h-8 mb-2 opacity-50" />
              <p className="text-sm">No files found.</p>
            </div>
          ) : (
            <div className="py-2">
              {tree.map((node, idx) => (
                <TreeNode key={idx} node={node} searchTerm={searchTerm} />
              ))}
            </div>
          )}
        </div>

        {/* Modules Sidebar */}
        <div className="hidden md:flex w-64 flex-col overflow-y-auto scrollbar-none bg-theme-bg-secondary/20 p-4">
          <h3 className="text-xs font-bold text-theme-text-muted uppercase tracking-wider mb-4">Detected Modules</h3>
          {modules && modules.length > 0 ? (
            <div className="space-y-3">
              {modules.map((mod, idx) => (
                <div key={idx} className="p-3 bg-theme-bg-primary border border-theme-border-primary/10 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <Folder className="w-3.5 h-3.5 text-blue-400" />
                    <span className="text-sm font-bold text-theme-text-primary truncate">{mod.name}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-[10px] bg-theme-bg-secondary px-2 py-0.5 rounded uppercase font-bold text-theme-text-secondary">{mod.type}</span>
                    <span className="text-[10px] text-theme-text-muted">{mod.fileCount} files</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-theme-text-muted">No specific modules detected.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default FilesView;
