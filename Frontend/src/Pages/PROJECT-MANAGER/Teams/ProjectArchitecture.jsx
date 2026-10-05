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
  const [status, setStatus] = useState('loading'); // loading, not_connected, not_analyzed, queued, running, completed, failed
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState(null);
  const [meta, setMeta] = useState(null);
  const [activeView, setActiveView] = useState('overview'); // overview, graph, flows, apis, services, data, files, dependencies, languages, infra, security
  const [loadingTime, setLoadingTime] = useState(0);

  const dispatch = useDispatch();
  const cachedArchitecture = useSelector(store => store.projects?.architectureByProject?.[projectId]);

  const fetchArchitecture = async (forceCache = false) => {
    // If not polling/forcing, and we have cache, use it
    if (!forceCache && cachedArchitecture?.isFetched && status !== 'queued' && status !== 'running' && cachedArchitecture.data.status !== 'queued' && cachedArchitecture.data.status !== 'running') {
      const data = cachedArchitecture.data;
      setStatus(data.status);
      if (data.status === 'completed') {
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
      const data = res.data;
      
      // Save to Redux cache
      dispatch(setProjectArchitecture({ projectId, data }));

      setStatus(data.status);
      
      if (data.status === 'completed') {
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
    setStatus('loading');
    try {
      const res = await axios.post(`${BASE_URL}/teams/${teamId}/projects/${projectId}/architecture/analyze${force ? '?force=true' : ''}`, {}, { withCredentials: true });
      const data = res.data;
      dispatch(setProjectArchitecture({ projectId, data }));
      setStatus(data.status);
      setProgress(data.progress);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to start analysis");
      setStatus('error');
    }
  };

  const handleRegenerate = () => {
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

  if (status === 'not_connected') {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center animate-in fade-in zoom-in-95">
        <Network className="w-12 h-12 text-theme-text-muted mb-4 opacity-50" />
        <h3 className="text-lg font-bold text-theme-text-primary mb-2">Repository Not Connected</h3>
        <p className="text-sm text-theme-text-muted max-w-md">
          Please connect a GitHub repository to analyze and view the project architecture.
        </p>
      </div>
    );
  }

  if (status === 'not_analyzed' || status === 'failed') {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center animate-in fade-in zoom-in-95">
        {status === 'failed' ? (
          <AlertCircle className="w-12 h-12 text-red-400 mb-4 opacity-50" />
        ) : (
          <Network className="w-12 h-12 text-theme-text-muted mb-4 opacity-50" />
        )}
        <h3 className="text-lg font-bold text-theme-text-primary mb-2">
          {status === 'failed' ? 'Analysis Failed' : 'Architecture Not Analyzed'}
        </h3>
        <p className="text-sm text-theme-text-muted max-w-md mb-6">
          {status === 'failed' 
            ? (error || "An error occurred during repository analysis. This may be due to heavy repository size or temporary GitHub rate limits.") 
            : "Click below to scan the repository and build an interactive architecture graph."}
        </p>
        <button
          onClick={() => startAnalysis(true)}
          className="flex items-center gap-2 px-6 py-2.5 bg-theme-text-primary text-theme-bg-primary font-bold rounded-xl hover:opacity-90 transition-all shadow-lg hover:shadow-xl active:scale-95"
        >
          <Server className="w-4 h-4" />
          {status === 'failed' ? 'Retry Analysis' : 'Start Analysis'}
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
        
        <button
          onClick={handleRegenerate}
          className="flex items-center gap-2 px-4 py-2 bg-theme-bg-secondary text-theme-text-primary text-sm font-bold rounded-xl border border-theme-border-primary/20 hover:bg-theme-bg-tertiary transition-all shrink-0"
        >
          <RefreshCw className="w-4 h-4" />
          Regenerate
        </button>
      </div>

      {/* Stale Warning */}
      {meta?.analyzedAt && (new Date() - new Date(meta.analyzedAt)) > 7 * 24 * 60 * 60 * 1000 && (
        <div className="flex items-start gap-3 p-4 mb-6 bg-amber-500/10 border border-amber-500/20 rounded-xl">
          <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="text-sm font-bold text-amber-500">Analysis may be outdated</h4>
            <p className="text-xs text-amber-500/80 mt-1">
              This architecture was last generated {new Date(meta.analyzedAt).toLocaleDateString()}. If major changes, new commits, or package updates occurred recently, please regenerate it to get the latest insights.
            </p>
          </div>
          <button 
            onClick={handleRegenerate}
            className="px-3 py-1.5 bg-amber-500 text-[#1a1a1a] text-xs font-bold rounded-lg hover:bg-amber-400 transition-colors"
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

