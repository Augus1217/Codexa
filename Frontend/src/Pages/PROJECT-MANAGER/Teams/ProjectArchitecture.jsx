import React, { useState, useEffect } from 'react';
import axios from 'axios';
import BASE_URL from '../../auth/baseURL';
import { Loader2, Server, Database, Code, Shield, Network, RefreshCw, AlertCircle, LayoutDashboard, Play, Globe, Box, ServerCrash, Table } from 'lucide-react';
import { motion } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import { setProjectArchitecture } from '../../../utils/projectSlice';

// Existing views
import ArchitectureGraph from './ArchitectureGraph';
import DependenciesView from './DependenciesView';
import LanguagesView from './LanguagesView';
import FilesView from './FilesView';
import ErrorBoundary from '@/components/ErrorBoundary';

// New views
import ArchitectureOverview from './ArchitectureOverview';
import CodebaseView from './CodebaseView';
import DataArchitecture from './DataArchitecture';

const ProjectArchitecture = ({ teamId, projectId, repository }) => {
  const [architecture, setArchitecture] = useState(null);
  const [status, setStatus] = useState('loading'); // loading, queued, running, completed, failed, none
  const [repoState, setRepoState] = useState({ connected: false, status: 'NOT_CONNECTED' });
  const [generationAllowed, setGenerationAllowed] = useState(false);
  const [isStale, setIsStale] = useState(false);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState(null);
  const [meta, setMeta] = useState(null);
  const [activeView, setActiveView] = useState('overview');
  const [loadingTime, setLoadingTime] = useState(0);
  const [showTip, setShowTip] = useState(false);

  const dispatch = useDispatch();
  const cachedArchitecture = useSelector(store => store.projects?.architectureByProject?.[projectId]);

  const fetchArchitecture = async (forceCache = false) => {
    // If not polling/forcing, and we have cache, use it
    if (!forceCache && cachedArchitecture?.isFetched && status !== 'queued' && status !== 'running' && cachedArchitecture.data?.analysisStatus !== 'queued' && cachedArchitecture.data?.analysisStatus !== 'running') {
      const data = cachedArchitecture.data;
      setStatus(data.analysisStatus || 'none');
      setRepoState(data.repository || { connected: false, status: 'NOT_CONNECTED' });
      setGenerationAllowed(data.generationAllowed);
      setIsStale(data.isStale);
      if (data.analysisStatus === 'completed' && data.architecture) {
        setArchitecture(data.architecture);
        setMeta({
          analyzedAt: data.analyzedAt,
          commitSha: data.commitSha
        });
      }
      setProgress(data.progress);
      setError(data.error);
      return;
    }

    try {
      const res = await axios.get(`${BASE_URL}/teams/${teamId}/projects/${projectId}/architecture`, { withCredentials: true });
      const data = res.data.data;
      
      // Save to Redux cache
      dispatch(setProjectArchitecture({ projectId, data }));

      setStatus(data.analysisStatus || 'none');
      setRepoState(data.repository || { connected: false, status: 'NOT_CONNECTED' });
      setGenerationAllowed(data.generationAllowed);
      setIsStale(data.isStale);
      
      if (data.analysisStatus === 'completed' && data.architecture) {
        setArchitecture(data.architecture);
        setMeta({
          analyzedAt: data.analyzedAt,
          commitSha: data.commitSha
        });
      }
      setProgress(data.progress);
      setError(data.error);
    } catch (err) {
      console.error("Failed to fetch architecture", err);
      setError(err.response?.data?.error || "Failed to load architecture data");
      setStatus('error');
    }
  };

  useEffect(() => {
    fetchArchitecture();
  }, [teamId, projectId]);

  // Tip timer
  useEffect(() => {
    if (architecture) {
      setShowTip(true);
      const timer = setTimeout(() => {
        setShowTip(false);
      }, 7000);
      return () => clearTimeout(timer);
    }
  }, [architecture]);

  // Polling for progress
  useEffect(() => {
    let interval;
    if (status === 'queued' || status === 'running') {
      interval = setInterval(() => {
        fetchArchitecture(true); // force bypass cache during polling
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [status, teamId, projectId]);

  // Loading Timer
  useEffect(() => {
    let interval;
    if (status === 'queued' || status === 'running') {
      interval = setInterval(() => {
        setLoadingTime(prev => {
          if (prev >= 180) {
            setStatus('failed');
            setError('Analysis timed out after 3 minutes. Please try again.');
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      setLoadingTime(0);
    }
    return () => clearInterval(interval);
  }, [status]);

  const startAnalysis = async (force = false) => {
    if (!generationAllowed) {
      setError("Repository is not established. Connect and sync a repository before generating the architecture.");
      return;
    }
    setStatus('loading');
    try {
      const res = await axios.post(`${BASE_URL}/teams/${teamId}/projects/${projectId}/architecture/analyze${force ? '?force=true' : ''}`, {}, { withCredentials: true });
      const data = res.data.data;
      dispatch(setProjectArchitecture({ projectId, data }));
      setStatus(data.analysisStatus || 'none');
      setProgress(data.progress);
      setError(null);
    } catch (err) {
      if (err.response?.data?.code === 'REPOSITORY_NOT_ESTABLISHED') {
        setGenerationAllowed(false);
      }
      setError(err.response?.data?.message || err.response?.data?.error || "Failed to start analysis");
      setStatus('failed');
    }
  };

  const handleRegenerate = () => {
    if (!generationAllowed) {
      setError("Repository must be connected and synced before regeneration.");
      return;
    }
    startAnalysis(true);
  };

  if (status === 'loading') {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-theme-text-muted animate-spin mb-4" />
        <p className="text-theme-text-secondary font-medium">Loading architecture data...</p>
      </div>
    );
  }

  // Handle repository disconnected/missing when there's NO architecture
  if (!architecture && (repoState.status === 'NOT_CONNECTED' || repoState.status === 'DISCONNECTED' || repoState.status === 'SYNC_FAILED')) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center animate-in fade-in zoom-in-95">
        <Network className="w-12 h-12 text-theme-text-muted mb-4 opacity-50" />
        <h3 className="text-lg font-bold text-theme-text-primary mb-2">
          {repoState.status === 'SYNC_FAILED' ? 'Repository Sync Failed' : 'Repository Required'}
        </h3>
        <p className="text-sm text-theme-text-muted max-w-md mb-6">
          {repoState.status === 'SYNC_FAILED' 
            ? 'The repository could not be synchronized. Architecture generation is unavailable until the repository is successfully synced.'
            : 'Connect and sync a repository to generate your project\'s architecture.'}
        </p>
      </div>
    );
  }

  if (!architecture && repoState.status === 'SYNCING') {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center animate-in fade-in zoom-in-95">
        <RefreshCw className="w-12 h-12 text-theme-text-primary mb-4 animate-spin opacity-80" />
        <h3 className="text-lg font-bold text-theme-text-primary mb-2">Repository Syncing</h3>
        <p className="text-sm text-theme-text-muted max-w-md">
          Your repository is currently being synchronized. Architecture generation will become available once syncing is complete.
        </p>
      </div>
    );
  }

  // Handle ready to generate (synced repo, no architecture yet) or generation failed
  if (!architecture && (status === 'none' || status === 'failed' || status === 'error')) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center animate-in fade-in zoom-in-95">
        {status === 'failed' || error ? (
          <AlertCircle className="w-12 h-12 text-red-400 mb-4 opacity-50" />
        ) : (
          <Network className="w-12 h-12 text-theme-text-muted mb-4 opacity-50" />
        )}
        <h3 className="text-lg font-bold text-theme-text-primary mb-2">
          {status === 'failed' || error ? 'Analysis Failed' : 'Repository Connected ✓'}
        </h3>
        <p className="text-sm text-theme-text-muted max-w-md mb-6">
          {status === 'failed' || error
            ? (error || "An error occurred during repository analysis.") 
            : "Architecture generation is available. Click below to scan the repository."}
        </p>
        <button
          onClick={() => startAnalysis(true)}
          disabled={!generationAllowed}
          className="flex items-center gap-2 px-6 py-2.5 bg-theme-text-primary text-theme-bg-primary font-bold rounded-xl hover:opacity-90 transition-all shadow-lg hover:shadow-xl active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Server className="w-4 h-4" />
          {status === 'failed' || error ? 'Retry Analysis' : 'Generate Architecture'}
        </button>
      </div>
    );
  }

  if (status === 'queued' || status === 'running') {
    return (
      <div className="flex flex-col items-center justify-center py-20 max-w-md mx-auto">
        <div className="relative w-16 h-16 mb-6">
          <div className="absolute inset-0 border-4 border-theme-border-primary/10 rounded-full"></div>
          <div 
            className="absolute inset-0 border-4 border-theme-text-primary rounded-full border-t-transparent animate-spin"
            style={{ animationDuration: '1.5s' }}
          ></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <RefreshCw className="w-6 h-6 text-theme-text-primary animate-pulse" />
          </div>
        </div>
        
        <h3 className="text-lg font-bold text-theme-text-primary mb-2">
          {status === 'queued' ? 'Analysis Queued' : 'Analyzing Repository...'}
        </h3>
        
        <div className="w-full bg-theme-bg-tertiary rounded-full h-2 mb-3 overflow-hidden border border-white/[0.05]">
          <motion.div 
            className="bg-theme-text-primary h-2 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progress?.percentage || 0}%` }}
            transition={{ ease: "easeOut" }}
          />
        </div>
        
        <p className="text-xs text-theme-text-muted font-medium text-center w-full truncate mb-1">
          {progress?.currentStep ? `Step: ${progress.currentStep.replace('_', ' ')}` : 'Preparing...'}
        </p>
        <p className="text-[10px] text-theme-text-disabled font-mono">
          Elapsed: {Math.floor(loadingTime / 60)}:{(loadingTime % 60).toString().padStart(2, '0')} / 3:00
        </p>
      </div>
    );
  }

  const TABS = [
    { id: 'overview', icon: LayoutDashboard, label: 'Overview' },
    { id: 'graph', icon: Network, label: 'Graph' },
    { id: 'codebase', icon: Box, label: 'Codebase' },
    { id: 'data', icon: Table, label: 'Data' },
    { id: 'dependencies', icon: Database, label: 'Dependencies' }
  ];

  // COMPLETED STATE
  return (
    <div className="flex flex-col h-full animate-in fade-in zoom-in-95 duration-300">
      
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        {/* View Switcher - Scrollable horizontally if needed */}
        <div className="flex-1 overflow-x-auto no-scrollbar mask-edges">
          <div className="flex items-center gap-1 p-1 bg-theme-bg-tertiary rounded-xl border border-white/[0.05] w-fit">
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveView(tab.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                  activeView === tab.id 
                    ? 'bg-theme-bg-primary text-theme-text-primary shadow-sm border border-white/[0.08]' 
                    : 'text-theme-text-muted hover:text-theme-text-secondary hover:bg-white/[0.02]'
                }`}
              >
                <tab.icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <div className={`overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] flex items-center justify-end ${showTip ? 'max-w-[250px]' : 'max-w-0'}`}>
            <div className={`whitespace-nowrap px-3 py-1.5 bg-theme-bg-secondary border border-theme-border-primary/10 rounded-xl text-xs font-medium text-theme-text-secondary flex items-center gap-1.5 transition-opacity duration-300 delay-150 ${showTip ? 'opacity-100' : 'opacity-0'}`}>
              <span className="text-[10px]">💡</span>
              Always regenerate for best results!
            </div>
          </div>
          <button
            onClick={handleRegenerate}
            disabled={!generationAllowed}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-xl border transition-all shrink-0 ${
              generationAllowed 
                ? 'bg-theme-bg-secondary text-theme-text-primary border-theme-border-primary/20 hover:bg-theme-bg-tertiary' 
                : 'bg-theme-bg-tertiary text-theme-text-muted border-theme-border-primary/10 cursor-not-allowed opacity-60'
            }`}
            title={!generationAllowed ? "Repository must be connected and synced before regeneration." : "Regenerate architecture"}
          >
            <RefreshCw className="w-4 h-4" />
            Regenerate
          </button>
        </div>
      </div>

      {/* Disconnected Repository Warning */}
      {architecture && repoState.status !== 'SYNCED' && (
        <div className="flex items-start gap-3 p-4 mb-6 bg-amber-500/10 border border-amber-500/20 rounded-xl">
          <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="text-sm font-bold text-amber-500">⚠ Repository disconnected</h4>
            <p className="text-xs text-amber-500/80 mt-1">
              This architecture was generated from a repository that is no longer connected or synced to this project. 
              You can still view this architecture, but regeneration is unavailable until the repository is successfully connected and synced again.
            </p>
          </div>
        </div>
      )}

      {/* Error Message if regeneration attempt failed */}
      {error && architecture && (
        <div className="flex items-start gap-3 p-4 mb-6 bg-red-500/10 border border-red-500/20 rounded-xl">
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="text-sm font-bold text-red-500">Action Failed</h4>
            <p className="text-xs text-red-500/80 mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* Stale Warning */}
      {isStale && generationAllowed && (
        <div className="flex items-start gap-3 p-4 mb-6 bg-blue-500/10 border border-blue-500/20 rounded-xl">
          <AlertCircle className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="text-sm font-bold text-blue-500">Architecture may be outdated</h4>
            <p className="text-xs text-blue-500/80 mt-1">
              The repository has changed since this architecture was generated. Please regenerate it to get the latest insights.
            </p>
          </div>
          <button 
            onClick={handleRegenerate}
            className="px-3 py-1.5 bg-blue-500 text-white text-xs font-bold rounded-lg hover:bg-blue-600 transition-colors"
          >
            Regenerate Now
          </button>
        </div>
      )}

      {/* Content Area */}
      <div className="flex-1 bg-theme-bg-primary rounded-2xl border border-theme-border-primary/10 overflow-hidden relative min-h-[600px]">
        <ErrorBoundary>
          {activeView === 'overview' && <ArchitectureOverview architecture={architecture} repositoryMeta={repository} onStartTour={() => setActiveView('codebase')} />}
          {activeView === 'graph' && <ArchitectureGraph architecture={architecture} />}
          {activeView === 'codebase' && <CodebaseView architecture={architecture} repository={repository} />}
          {activeView === 'data' && <DataArchitecture dataModels={architecture?.dataModels} databases={architecture?.databases} />}
          {activeView === 'dependencies' && <DependenciesView 
            dependencies={architecture?.dependencies} 
            applications={architecture?.applications} 
            infrastructure={architecture?.infrastructure}
            externalServices={architecture?.externalServices}
            security={architecture?.security}
            languages={architecture?.languages}
          />}
        </ErrorBoundary>
      </div>
      
    </div>
  );
};

export default ProjectArchitecture;

