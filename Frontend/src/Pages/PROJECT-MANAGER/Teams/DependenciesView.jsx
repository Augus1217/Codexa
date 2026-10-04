import React, { useState, useMemo } from 'react';
import { Package, Search, Tag, Cpu, Shield, Wrench, ArrowLeft, ServerCrash, Database, Code } from 'lucide-react';
import InfrastructureView from './InfrastructureView';
import SecurityView from './SecurityView';
import LanguagesView from './LanguagesView';

// Existing Dependencies list component
const DependenciesList = ({ dependencies = [], applications = [] }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all'); // all, runtime, development

  const filteredDependencies = useMemo(() => {
    return dependencies.filter(dep => {
      const matchesSearch = dep.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = filterType === 'all' || dep.type === filterType;
      return matchesSearch && matchesType;
    }).sort((a, b) => a.name.localeCompare(b.name));
  }, [dependencies, searchTerm, filterType]);

  const getCategoryColor = (category) => {
    const colors = {
      framework: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
      database: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
      auth: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
      ui: 'text-pink-400 bg-pink-500/10 border-pink-500/20',
      testing: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
      build: 'text-slate-400 bg-slate-500/10 border-slate-500/20',
      cloud: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
      other: 'text-gray-400 bg-gray-500/10 border-gray-500/20'
    };
    return colors[category] || colors.other;
  };

  return (
    <div className="flex flex-col h-full bg-theme-bg-primary absolute inset-0">
      {/* Header / Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 border-b border-theme-border-primary/10 gap-4 bg-theme-bg-secondary/50">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-text-muted" />
          <input
            type="text"
            placeholder="Search dependencies..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-theme-bg-primary border border-theme-border-primary/20 rounded-lg text-sm text-theme-text-primary focus:outline-none focus:border-theme-text-primary transition-colors"
          />
        </div>
        
        <div className="flex items-center gap-2 bg-theme-bg-primary p-1 rounded-lg border border-theme-border-primary/10">
          <button
            onClick={() => setFilterType('all')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${filterType === 'all' ? 'bg-theme-bg-secondary text-theme-text-primary' : 'text-theme-text-muted hover:text-theme-text-secondary'}`}
          >
            All
          </button>
          <button
            onClick={() => setFilterType('runtime')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${filterType === 'runtime' ? 'bg-theme-bg-secondary text-theme-text-primary' : 'text-theme-text-muted hover:text-theme-text-secondary'}`}
          >
            Runtime
          </button>
          <button
            onClick={() => setFilterType('development')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors ${filterType === 'development' ? 'bg-theme-bg-secondary text-theme-text-primary' : 'text-theme-text-muted hover:text-theme-text-secondary'}`}
          >
            Dev
          </button>
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto scrollbar-none p-4">
        {filteredDependencies.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-theme-text-muted">
            <Package className="w-12 h-12 mb-2 opacity-50" />
            <p>No dependencies found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredDependencies.map((dep, idx) => (
              <div key={`${dep.name}-${idx}`} className="flex flex-col p-4 bg-theme-bg-secondary rounded-xl border border-theme-border-primary/10 hover:border-theme-border-primary/30 transition-colors">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <Package className="w-4 h-4 text-theme-text-secondary shrink-0" />
                    <span className="font-bold text-theme-text-primary truncate" title={dep.name}>
                      {dep.name}
                    </span>
                  </div>
                  <span className="text-xs font-mono bg-theme-bg-primary px-2 py-0.5 rounded text-theme-text-muted border border-white/[0.05]">
                    {dep.version}
                  </span>
                </div>
                
                <div className="flex items-center gap-2 mt-auto">
                  <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded-md border ${getCategoryColor(dep.category)}`}>
                    {dep.category}
                  </span>
                  <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded-md border ${dep.type === 'runtime' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-orange-500/10 text-orange-400 border-orange-500/20'}`}>
                    {dep.type === 'runtime' ? 'Dep' : 'Dev'}
                  </span>
                  {applications.length > 1 && (
                    <span className="text-[10px] text-theme-text-muted truncate ml-auto bg-theme-bg-primary px-2 py-1 rounded-md border border-white/[0.05]" title={dep.application}>
                      {dep.application}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Main wrapper component
const DependenciesView = ({ dependencies = [], applications = [], infrastructure = [], externalServices = [], security = {}, languages = [] }) => {
  const [activeSection, setActiveSection] = useState(null); // 'all', 'infra', 'security', 'languages'

  if (activeSection === 'all') {
    return (
      <div className="flex flex-col h-full bg-theme-bg-primary absolute inset-0">
        <div className="shrink-0 p-4 border-b border-theme-border-primary/10 bg-theme-bg-primary z-10">
          <button 
            onClick={() => setActiveSection(null)}
            className="flex items-center gap-2 text-sm font-bold text-theme-text-muted hover:text-theme-text-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Sections
          </button>
        </div>
        <div className="flex-1 relative">
          <DependenciesList dependencies={dependencies} applications={applications} />
        </div>
      </div>
    );
  }

  if (activeSection === 'infra') {
    return (
      <div className="flex flex-col h-full bg-theme-bg-primary absolute inset-0">
        <div className="shrink-0 p-4 border-b border-theme-border-primary/10 bg-theme-bg-primary z-10">
          <button 
            onClick={() => setActiveSection(null)}
            className="flex items-center gap-2 text-sm font-bold text-theme-text-muted hover:text-theme-text-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Sections
          </button>
        </div>
        <div className="flex-1 relative">
          <InfrastructureView infrastructure={infrastructure} externalServices={externalServices} />
        </div>
      </div>
    );
  }

  if (activeSection === 'security') {
    return (
      <div className="flex flex-col h-full bg-theme-bg-primary absolute inset-0">
        <div className="shrink-0 p-4 border-b border-theme-border-primary/10 bg-theme-bg-primary z-10">
          <button 
            onClick={() => setActiveSection(null)}
            className="flex items-center gap-2 text-sm font-bold text-theme-text-muted hover:text-theme-text-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Sections
          </button>
        </div>
        <div className="flex-1 relative">
          <SecurityView security={security} />
        </div>
      </div>
    );
  }

  if (activeSection === 'languages') {
    return (
      <div className="flex flex-col h-full bg-theme-bg-primary absolute inset-0">
        <div className="shrink-0 p-4 border-b border-theme-border-primary/10 bg-theme-bg-primary z-10">
          <button 
            onClick={() => setActiveSection(null)}
            className="flex items-center gap-2 text-sm font-bold text-theme-text-muted hover:text-theme-text-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Sections
          </button>
        </div>
        <div className="flex-1 relative">
          <LanguagesView languages={languages} />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-theme-bg-primary p-6 lg:p-10 absolute inset-0 overflow-y-auto scrollbar-none">
      <div className="max-w-5xl mx-auto w-full">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-black text-theme-text-primary mb-3">System Dependencies</h2>
          <p className="text-theme-text-muted max-w-2xl mx-auto">
            Explore the underlying software packages, infrastructure components, and security mechanisms that power this project.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Option 1: All Dependencies */}
          <div 
            onClick={() => setActiveSection('all')}
            className="group flex flex-col items-center text-center p-6 bg-theme-bg-secondary hover:bg-theme-bg-tertiary rounded-2xl border border-theme-border-primary/10 hover:border-blue-500/30 cursor-pointer transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-500/10"
          >
            <div className="w-14 h-14 rounded-2xl bg-blue-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
              <Database className="w-7 h-7 text-blue-400" />
            </div>
            <h3 className="text-lg font-bold text-theme-text-primary mb-2">Packages</h3>
            <p className="text-xs text-theme-text-muted mb-6 flex-1">
              View all runtime and development packages, frameworks, and libraries.
            </p>
            <div className="mt-auto">
              <span className="text-xs font-bold text-blue-400 bg-blue-500/10 px-3 py-1.5 rounded-lg border border-blue-500/20">
                {dependencies?.length || 0} Packages
              </span>
            </div>
          </div>

          {/* Option 2: Languages */}
          <div 
            onClick={() => setActiveSection('languages')}
            className="group flex flex-col items-center text-center p-6 bg-theme-bg-secondary hover:bg-theme-bg-tertiary rounded-2xl border border-theme-border-primary/10 hover:border-orange-500/30 cursor-pointer transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-orange-500/10"
          >
            <div className="w-14 h-14 rounded-2xl bg-orange-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
              <Code className="w-7 h-7 text-orange-400" />
            </div>
            <h3 className="text-lg font-bold text-theme-text-primary mb-2">Languages</h3>
            <p className="text-xs text-theme-text-muted mb-6 flex-1">
              Analyze primary programming languages and their usage statistics.
            </p>
            <div className="mt-auto">
              <span className="text-xs font-bold text-orange-400 bg-orange-500/10 px-3 py-1.5 rounded-lg border border-orange-500/20">
                {languages?.length || 0} Languages
              </span>
            </div>
          </div>

          {/* Option 3: Infrastructure */}
          <div 
            onClick={() => setActiveSection('infra')}
            className="group flex flex-col items-center text-center p-6 bg-theme-bg-secondary hover:bg-theme-bg-tertiary rounded-2xl border border-theme-border-primary/10 hover:border-emerald-500/30 cursor-pointer transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-500/10"
          >
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
              <ServerCrash className="w-7 h-7 text-emerald-400" />
            </div>
            <h3 className="text-lg font-bold text-theme-text-primary mb-2">Infrastructure</h3>
            <p className="text-xs text-theme-text-muted mb-6 flex-1">
              Explore docker containers, cloud services, and external APIs.
            </p>
            <div className="mt-auto">
              <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/20">
                {(infrastructure?.length || 0) + (externalServices?.length || 0)} Components
              </span>
            </div>
          </div>

          {/* Option 4: Security */}
          <div 
            onClick={() => setActiveSection('security')}
            className="group flex flex-col items-center text-center p-6 bg-theme-bg-secondary hover:bg-theme-bg-tertiary rounded-2xl border border-theme-border-primary/10 hover:border-purple-500/30 cursor-pointer transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-purple-500/10"
          >
            <div className="w-14 h-14 rounded-2xl bg-purple-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
              <Shield className="w-7 h-7 text-purple-400" />
            </div>
            <h3 className="text-lg font-bold text-theme-text-primary mb-2">Security</h3>
            <p className="text-xs text-theme-text-muted mb-6 flex-1">
              Inspect authentication mechanisms and data protection strategies.
            </p>
            <div className="mt-auto">
              <span className="text-xs font-bold text-purple-400 bg-purple-500/10 px-3 py-1.5 rounded-lg border border-purple-500/20">
                View Mechanisms
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Mock icons if lucide doesn't have them
const Layout = ({className}) => <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="3" y1="9" x2="21" y2="9"></line><line x1="9" y1="21" x2="9" y2="9"></line></svg>;
const DatabaseIcon = ({className}) => <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path></svg>;
const Monitor = ({className}) => <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>;
const TestTube = ({className}) => <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 7 6.82 21.18a2.83 2.83 0 0 1-3.99-.01v0a2.83 2.83 0 0 1 0-4L17 2"></path><path d="m16 2 6 6"></path><path d="M12 16H4"></path></svg>;
const Cloud = ({className}) => <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"></path></svg>;

export default DependenciesView;
