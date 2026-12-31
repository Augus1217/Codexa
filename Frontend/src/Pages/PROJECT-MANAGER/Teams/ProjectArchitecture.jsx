import React, { useState, useEffect, useRef } from 'react';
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
import GlowTabBar from '@/components/ui/GlowTabBar';

// New views
import ArchitectureOverview from './ArchitectureOverview';
import CodebaseView from './CodebaseView';
import DataArchitecture from './DataArchitecture';
import ArchitectureRegenerateTip from './ArchitectureRegenerateTip';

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
  const regenerateBtnRef = useRef(null);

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

  // Trigger Regenerate on N+R (simultaneous chord or quick N → R sequence)
  useEffect(() => {
    if (!architecture || !generationAllowed || status === 'loading' || status === 'queued' || status === 'running') {
      return undefined;
    }

    const pressedKeys = new Set();
    let nPressedAt = 0;
    const SEQUENCE_WINDOW_MS = 800;

    const isEditableTarget = (target) => {
      if (!target) return false;
      const tag = target.tagName?.toLowerCase();
      return tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable;
    };

    const clearKeys = () => {
      pressedKeys.clear();
      nPressedAt = 0;
    };

    const handleKeyDown = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (isEditableTarget(e.target)) return;

      const key = e.key?.toLowerCase();
      if (key !== 'n' && key !== 'r') return;

      const now = Date.now();
      pressedKeys.add(key);

      if (key === 'n') {
        if (pressedKeys.has('r')) {
          e.preventDefault();
          clearKeys();
          regenerateBtnRef.current?.click();
        } else {
          nPressedAt = now;
        }
        return;
      }

      if (key === 'r' && (pressedKeys.has('n') || now - nPressedAt <= SEQUENCE_WINDOW_MS)) {
        e.preventDefault();
        clearKeys();
        regenerateBtnRef.current?.click();
      }
    };

    const handleKeyUp = (e) => {
      const key = e.key?.toLowerCase();
      if (key === 'n' || key === 'r') {
        pressedKeys.delete(key);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', clearKeys);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', clearKeys);
    };
  }, [architecture, generationAllowed, status]);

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
    <div className="flex flex-col h-full animate-in fade-in duration-300">
      
      {/* Calm Linear-style Sub-navigation */}
      <GlowTabBar
        tabs={TABS}
        activeTab={activeView}
        onChange={setActiveView}
        layoutId="archActiveTab"
        className="mb-2"
        tabClassName="text-[13px]"
        rightContent={
          <div className="flex items-center gap-2.5 min-w-0">
            {generationAllowed && (
              <ArchitectureRegenerateTip
                key={`${projectId}-${meta?.commitSha || meta?.analyzedAt || 'tip'}`}
                architecture={architecture}
                meta={meta}
                isStale={isStale}
              />
            )}
            <button
              ref={regenerateBtnRef}
              type="button"
              onClick={handleRegenerate}
              disabled={!generationAllowed}
              aria-label="Regenerate architecture (N + R)"
              aria-keyshortcuts="n r"
              className={`h-11 px-4 rounded-xl inline-flex items-center justify-center gap-2 text-[13px] font-bold tracking-tight transition-all duration-200 shrink-0 ${
                generationAllowed
                  ? 'bg-white hover:bg-zinc-200 active:scale-95 text-black cursor-pointer shadow-[0_6px_20px_rgba(255,255,255,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-black'
                  : 'bg-white/[0.05] text-zinc-500 cursor-not-allowed'
              }`}
              title={!generationAllowed ? "Repository must be connected and synced before regeneration." : "Regenerate architecture (N + R)"}
            >
              <RefreshCw
                className={`w-3.5 h-3.5 shrink-0 ${generationAllowed ? 'text-black' : 'text-zinc-500'}`}
                strokeWidth={2.3}
              />
              <span>Regenerate</span>
              <span className="hidden sm:inline-flex items-center gap-1 select-none pl-0.5" aria-hidden="true">
                <kbd
                  className={`min-w-[20px] h-5 px-1.5 rounded-md font-mono text-[10px] font-bold inline-flex items-center justify-center leading-none ${
                    generationAllowed ? 'bg-black/[0.08] text-black/80' : 'bg-white/[0.05] text-zinc-600'
                  }`}
                >
                  N
                </kbd>
                <span className={`text-[10px] font-semibold leading-none ${generationAllowed ? 'text-black/45' : 'text-zinc-600'}`}>
                  +
                </span>
                <kbd
                  className={`min-w-[20px] h-5 px-1.5 rounded-md font-mono text-[10px] font-bold inline-flex items-center justify-center leading-none ${
                    generationAllowed ? 'bg-black/[0.08] text-black/80' : 'bg-white/[0.05] text-zinc-600'
                  }`}
                >
                  R
                </kbd>
              </span>
            </button>
          </div>
        }
      />

      {/* Disconnected Repository Warning */}
      {architecture && repoState.status !== 'SYNCED' && (
        <div className="flex items-start gap-3 p-4 mt-4 bg-amber-500/10 rounded-xl">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="text-xs font-semibold text-amber-300">Repository disconnected</h4>
            <p className="text-xs text-zinc-400 mt-0.5">
              This architecture was generated from a repository that is no longer synced. You can still browse it, but regeneration requires an active sync.
            </p>
          </div>
        </div>
      )}

      {/* Error Message if regeneration attempt failed */}
      {error && architecture && (
        <div className="flex items-start gap-3 p-4 mt-4 bg-red-500/10 rounded-xl">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="text-xs font-semibold text-red-300">Action Failed</h4>
            <p className="text-xs text-zinc-400 mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* Stale Warning */}
      {isStale && generationAllowed && (
        <div className="flex items-center justify-between gap-3 p-4 mt-4 bg-[#111215] rounded-xl">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-4 h-4 text-zinc-300 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-semibold text-white">Architecture may be outdated</h4>
              <p className="text-xs text-zinc-500 mt-0.5">
                The repository has changed since the last scan.
              </p>
            </div>
          </div>
          <button 
            onClick={handleRegenerate}
            className="px-3 py-1.5 bg-white text-black text-xs font-semibold rounded-lg hover:bg-zinc-200 transition-colors shrink-0 cursor-pointer"
          >
            Regenerate
          </button>
        </div>
      )}

      {/* Content Area */}
      <div className="flex-1 bg-transparent overflow-hidden relative min-h-[600px]">
        <ErrorBoundary>
          {activeView === 'overview' && <ArchitectureOverview architecture={architecture} repositoryMeta={repository} onStartTour={() => setActiveView('codebase')} />}
          {activeView === 'graph' && (
            <ArchitectureGraph
              architecture={architecture}
              projectName={repository?.name}
            />
          )}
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

