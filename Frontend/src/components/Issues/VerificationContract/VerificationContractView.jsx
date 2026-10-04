import React, { useState, useEffect, useContext, useRef } from 'react';
import { generateContract, regenerateContract, getCurrentContract, getGenerationState, approveContract, updateContract, createManualContract, deleteContract } from "../../../api/verificationContract.api";
import { SocketContext } from "../../../socket/SocketContext";
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, CheckCircle2, AlertTriangle, ChevronDown, ChevronUp, History, PenLine, Trash2, Clock, Map, AlertCircle, Sparkles, Network, Activity, FileSearch, Code, BrainCircuit, RefreshCw } from 'lucide-react';
import ContractEditor from "./ContractEditor";
import DeleteConfirmModal from "../../../Pages/PROJECT-MANAGER/DeleteConfirmModal";

const GENERATING_MESSAGES = [
    { text: "Analyzing issue context and requirements...", icon: FileSearch },
    { text: "Scanning repository for code structure and standards...", icon: Code },
    { text: "Designing implementation subtasks...", icon: Network },
    { text: "Estimating complexity and developer effort...", icon: Activity },
    { text: "Formulating strict verification checkpoints...", icon: CheckCircle2 },
    { text: "Consulting our AI for edge cases...", icon: BrainCircuit },
    { text: "Assembling final verification contract...", icon: Sparkles }
];

const GeneratingContractView = ({ status, stalled, handleForceRegenerate }) => {
    const [msgIndex, setMsgIndex] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setMsgIndex(prev => (prev + 1) % GENERATING_MESSAGES.length);
        }, 3500);
        return () => clearInterval(timer);
    }, []);

    const CurrentIcon = GENERATING_MESSAGES[msgIndex].icon;

    return (
        <div className="flex flex-col items-center justify-center h-full min-h-[400px] py-12 space-y-8 max-w-xl mx-auto text-center px-4">
            <div className="relative w-24 h-24 flex items-center justify-center">
                <div className="absolute inset-0 border-t-2 border-r-2 border-emerald-500/30 rounded-full animate-[spin_3s_linear_infinite]" />
                <div className="absolute inset-2 border-b-2 border-l-2 border-cyan-500/30 rounded-full animate-[spin_2s_linear_infinite_reverse]" />
                <div className="absolute inset-4 border-t-2 border-l-2 border-teal-500/30 rounded-full animate-[spin_4s_linear_infinite]" />
                <div className="w-10 h-10 bg-theme-bg-elevated rounded-full flex items-center justify-center shadow-lg border border-white/5 relative z-10">
                    <Activity className="w-5 h-5 text-emerald-400 animate-pulse" />
                </div>
            </div>

            <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold tracking-widest uppercase">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    {status || 'GENERATING'}
                </div>

                <div className="h-24 w-full flex flex-col items-center justify-center gap-2">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={msgIndex}
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -10, scale: 0.95 }}
                            transition={{ duration: 0.4, ease: "easeOut" }}
                            className="flex flex-col items-center justify-center gap-3"
                        >
                            <CurrentIcon className="w-6 h-6 text-emerald-500/70" />
                            <p className="text-base font-medium text-theme-text-secondary w-[500px] max-w-full">
                                {GENERATING_MESSAGES[msgIndex].text}
                            </p>
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
            
            <div className="flex gap-1.5 mb-4">
                {GENERATING_MESSAGES.map((_, i) => (
                    <div 
                        key={i} 
                        className={`h-1 rounded-full transition-all duration-500 ${
                            i === msgIndex ? 'w-4 bg-emerald-500' : 'w-1.5 bg-white/10'
                        }`}
                    />
                ))}
            </div>

            <p className="text-xs text-theme-text-disabled mt-2">This is handled securely in the background. You may close this page.</p>

            {stalled && (
                <button 
                    onClick={handleForceRegenerate}
                    className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-sm rounded-lg transition-colors border border-red-500/20 flex items-center gap-2 mt-4"
                >
                    <History className="w-4 h-4" />
                    Force Regenerate
                </button>
            )}
        </div>
    );
};

const VerificationContractView = ({ teamId, issueId, myRole, onContractChange }) => {
  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generationState, setGenerationState] = useState(null); // Tracks the active async BullMQ job state
  const [error, setError] = useState(null);
  const [expandedSection, setExpandedSection] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isApproving, setIsApproving] = useState(false);
  const [notIssued, setNotIssued] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showRegenerateConfirm, setShowRegenerateConfirm] = useState(false);
  const [stalled, setStalled] = useState(false);

  const socketRef = useContext(SocketContext);

  // Stalled timer: show regenerate button after 20s of generation
  useEffect(() => {
    let timer;
    if (generationState) {
       timer = setTimeout(() => {
           setStalled(true);
       }, 20000);
    } else {
       setStalled(false);
    }
    return () => clearTimeout(timer);
  }, [generationState]);

  const fetchContractAndState = async () => {
    try {
      setLoading(true);
      // Fetch generation state first to see if a background job is running
      const stateData = await getGenerationState(teamId, issueId);
      if (stateData.generation && (stateData.generation.status === 'queued' || stateData.generation.status === 'processing')) {
        setGenerationState(stateData.generation);
        // We do not set loading=false because we'll render the Generating UI
      } else {
        setGenerationState(null);
      }

      // Fetch the actual contract
      const data = await getCurrentContract(teamId, issueId);
      if (data.notIssued || !data.contract) {
        setNotIssued(Boolean(data.notIssued));
        setContract(null);
        onContractChange?.(false);
      } else {
        setNotIssued(false);
        setContract(data.contract || null);
        onContractChange?.(Boolean(data.contract));
      }
      setError(null);
    } catch (err) {
      setError("Failed to fetch contract.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContractAndState();
  }, [teamId, issueId]);

  // Polling fallback: if WebSocket misses the completed/failed event,
  // this polls every 5s while generation is active so the UI self-recovers.
  const isGenerating = Boolean(generationState);
  useEffect(() => {
    if (!isGenerating) return;

    const pollInterval = setInterval(async () => {
      try {
        const stateData = await getGenerationState(teamId, issueId);
        if (!stateData.generation ||
            !['queued', 'processing'].includes(stateData.generation.status)) {
          // Generation finished (completed or failed) but WS event was missed
          clearInterval(pollInterval);
          setGenerationState(null);
          if (stateData.generation?.status === 'failed') {
            setError(stateData.generation.error?.message || "Generation failed.");
            setLoading(false);
          } else {
            fetchContractAndState();
          }
        }
      } catch (err) {
        // Ignore polling errors — WebSocket or next poll will catch it
      }
    }, 5000);

    return () => clearInterval(pollInterval);
  }, [isGenerating, teamId, issueId]);

  useEffect(() => {
    if (!socketRef || !socketRef.current) return;

    const handleSocketMessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload.does === 'verification:generation:stage') {
          if (payload.data.issueId === issueId) {
             setGenerationState(payload.data);
          }
        } else if (payload.does === 'verification:generation:completed') {
          if (payload.data.issueId === issueId) {
             setGenerationState(null);
             fetchContractAndState();
          }
        } else if (payload.does === 'verification:generation:failed') {
          if (payload.data.issueId === issueId) {
             setGenerationState(null);
             setError(payload.data.error || "Generation failed.");
          }
        }
      } catch (err) {
        console.error("Error parsing WS message", err);
      }
    };

    socketRef.current.addEventListener('message', handleSocketMessage);
    return () => {
      if (socketRef.current) {
        socketRef.current.removeEventListener('message', handleSocketMessage);
      }
    };
  }, [socketRef, issueId]);

  const toggleExpand = (id) => {
    setExpandedSection(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleGenerate = async () => {
    if (generationState) return; // Prevent if already running
    try {
      setLoading(true);
      setShowRegenerateConfirm(false);
      const res = await generateContract(teamId, issueId);
      
      if (res.generation) {
         setGenerationState(res.generation);
      }
      setError(null);
      // Wait for WS events to update UI state
    } catch (err) {
      if (err.response?.status === 429) {
        setError(err.response.data.error || "Please wait before generating again.");
      } else {
        setError("Failed to request generation.");
      }
      setLoading(false);
    }
  };

  const handleForceRegenerate = async () => {
    try {
      setLoading(true);
      setStalled(false);
      const res = await regenerateContract(teamId, issueId);
      if (res.generation) {
         setGenerationState(res.generation);
      }
      setError(null);
    } catch (err) {
      if (err.response?.status === 429) {
        setError(err.response.data.error || "Please wait before regenerating again.");
      } else {
        setError("Failed to force regenerate.");
      }
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    try {
      setIsApproving(true);
      await approveContract(teamId, issueId);
      onContractChange?.(true);
      await fetchContractAndState();
    } catch (err) {
      setError("Failed to approve contract.");
    } finally {
      setIsApproving(false);
    }
  };

  const handleSaveEdit = async (updates) => {
    try {
      setIsSaving(true);
      await updateContract(teamId, issueId, updates);
      setIsEditing(false);
      onContractChange?.(true);
      await fetchContractAndState();
    } catch (err) {
      setError("Failed to save changes.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreateManual = async () => {
    try {
      setLoading(true);
      await createManualContract(teamId, issueId);
      onContractChange?.(true);
      await fetchContractAndState();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to create manual contract.");
      setLoading(false);
    }
  };

  const handleDelete = () => {
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    try {
      setLoading(true);
      await deleteContract(teamId, issueId);
      onContractChange?.(false);
      await fetchContractAndState();
      setShowDeleteConfirm(false);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to delete contract.");
      setLoading(false);
    }
  };

    if (generationState) {
      const stageTitles = {
        queued: "Queued for Generation",
        issue_analysis: "Analyzing Issue Requirements",
        repository_analysis: "Scanning Repository Context",
        subtask_generation: "Designing Implementation Subtasks",
        effort_estimation: "Predicting Task Effort",
        contract_assembly: "Assembling Verification Contract",
        completed: "Finalizing",
        failed: "Failed"
      };
      return (
        <GeneratingContractView 
          status={stageTitles[generationState.stage] || generationState.stage} 
          stalled={stalled} 
          handleForceRegenerate={handleForceRegenerate} 
        />
      );
    }

  if (loading && !contract) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-theme-text-muted">
        <Loader2 className="w-6 h-6 animate-spin mb-4 text-theme-text-disabled" />
        <p className="text-sm">Retrieving Verification Contract...</p>
      </div>
    );
  }

  if (notIssued || (!contract && myRole !== 'admin' && myRole !== 'leader')) {
    return (
      <div className="bg-theme-bg-elevated/50 rounded-xl p-8 border border-theme-border-subtle/50 flex flex-col items-center text-center">
        <h3 className="text-lg font-medium text-zinc-200 mb-2">Verification Contract Not Issued</h3>
        <p className="text-sm text-theme-text-muted max-w-md">
          The verification contract for this issue has not been issued or approved yet.
        </p>
      </div>
    );
  }

  if (!contract) {
    return (
      <div className="bg-theme-bg-elevated/50 rounded-xl p-8 border border-theme-border-subtle/50 flex flex-col items-center text-center">
        <h3 className="text-lg font-medium text-zinc-200 mb-2">No Verification Contract</h3>
        <p className="text-sm text-theme-text-muted max-w-md mb-6">
          A verification contract defines exactly what must be true for this issue to be considered complete.
        </p>
        <div className="flex gap-4">
          <button
            onClick={handleGenerate}
            disabled={loading || generationState !== null}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${loading || generationState !== null ? 'bg-[#0a0a0a] text-theme-text-disabled cursor-not-allowed' : 'bg-white text-black hover:bg-zinc-200'}`}
          >
            {loading || generationState !== null ? "Generating..." : "Generate with AI"}
          </button>
          <button
            onClick={handleCreateManual}
            disabled={loading}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${loading ? 'bg-[#0a0a0a] text-theme-text-disabled cursor-not-allowed border-none' : 'bg-[#0a0a0a] text-theme-text-primary hover:bg-theme-bg-overlay border-none'}`}
          >
            Create Blank Contract
          </button>
        </div>
      </div>
    );
  }

  if (isEditing) {
    return (
      <div className="h-full overflow-y-auto scrollbar-none p-4 custom-scrollbar">
        <ContractEditor 
          contract={contract} 
          onSave={handleSaveEdit} 
          onCancel={() => setIsEditing(false)} 
          isSaving={isSaving} 
        />
      </div>
    );
  }

  const {
    version,
    status,
    readinessScore,
    confidence,
    summary,
    preconditions,
    strategicDirectives,
    requirements,
    checkpoints,
    edgeCases,
    expectedBehaviors,
    testExpectations,
    evidenceRequirements,
    verificationRules,
    ambiguities,
    customFields,
    subtasks,
    totalEstimatedMinutes
  } = contract;

  return (
    <div className="bg-[#0D0D0E] rounded-xl overflow-hidden border border-theme-border-subtle relative">
      {loading && contract && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#0D0D0E]/60 backdrop-blur-md rounded-xl">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-500 mb-3" />
          <p className="text-sm font-medium text-theme-text-primary">Generating new Verification Contract...</p>
        </div>
      )}
      
      <div className={`transition-all duration-500 ${loading ? 'blur-sm opacity-50 pointer-events-none grayscale-[50%]' : ''}`}>
      {/* Header */}
      <div className="p-4 md:p-6 border-b border-theme-border-subtle flex flex-col sm:flex-row sm:items-start justify-between gap-4 bg-theme-bg-elevated/20">
        <div className="flex-1 min-w-0 pr-0 sm:pr-4">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <h2 className="text-lg font-medium text-zinc-100 truncate">Verification Contract</h2>
            <div className="flex items-center gap-2 shrink-0">
              <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-theme-bg-overlay text-theme-text-secondary">
                v{version}
              </span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                status === 'ACTIVE' || status === 'APPROVED' ? 'bg-emerald-500/10 text-emerald-400' :
                status === 'DRAFT' ? 'bg-amber-500/10 text-amber-400' : 'bg-theme-bg-overlay text-theme-text-muted'
              }`}>
                {status.replace('_', ' ')}
              </span>
            </div>
          </div>
          <p className="text-sm text-theme-text-disabled line-clamp-2">
            {summary || "Defines the exact requirements and evidence needed to verify this issue."}
          </p>
        </div>

        <div className="flex gap-6 items-end shrink-0 pt-2 sm:pt-0">
          <div className="flex flex-col items-end">
            <div className="text-3xl font-light text-zinc-100 mb-1">{confidence || 0}%</div>
            <div className="text-[10px] text-theme-text-disabled uppercase tracking-wider">Confidence</div>
          </div>
          <div className="flex flex-col items-end">
            <div className="text-3xl font-light text-zinc-100 mb-1">{readinessScore || 0}%</div>
            <div className="text-[10px] text-theme-text-disabled uppercase tracking-wider">Readiness</div>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-10">
        {/* Ambiguities - only show if there are any */}
        {ambiguities && ambiguities.length > 0 && (
          <div className="bg-amber-500/5 border border-amber-500/10 rounded-lg p-5">
            <div className="flex items-center gap-2 text-amber-400 mb-3">
              <AlertTriangle className="w-4 h-4" />
              <h3 className="text-sm font-medium">Ambiguity Detected</h3>
            </div>
            <ul className="space-y-2">
              {ambiguities.map((amb, idx) => (
                <li key={idx} className="text-sm text-theme-text-secondary flex items-start gap-2">
                  <span className="text-amber-500/50 mt-1">•</span>
                  <span>{amb}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Preconditions */}
        {preconditions && preconditions.length > 0 && (
          <section>
            <h3 className="text-xs font-semibold text-theme-text-disabled uppercase tracking-wider mb-4">Preconditions</h3>
            <ul className="list-disc list-inside space-y-1">
              {preconditions.map((pc, idx) => (
                <li key={idx} className="text-sm text-theme-text-secondary">{pc}</li>
              ))}
            </ul>
          </section>
        )}

        {/* AI Recommended Plan / Subtasks */}
        {subtasks && subtasks.length > 0 && (
          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="bg-[#09090b]/80 backdrop-blur-xl border border-emerald-500/20 rounded-2xl overflow-hidden relative shadow-[0_0_40px_rgba(16,185,129,0.05)]"
          >
            {/* Ambient Background Glow */}
            <div className="absolute top-0 left-1/4 w-1/2 h-32 bg-emerald-500/10 blur-[100px] pointer-events-none" />

            <div className="p-5 border-b border-emerald-500/10 flex items-center justify-between bg-gradient-to-r from-emerald-500/10 to-transparent relative z-10">
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 bg-emerald-500/20 rounded-md">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                </div>
                <h3 className="text-[15px] font-semibold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400">
                  AI Recommended Plan
                </h3>
              </div>
              <div className="text-xs px-3 py-1 bg-[#18181b] rounded-full border border-theme-border-subtle text-theme-text-muted font-medium shadow-inner">
                {subtasks.length} Subtask{subtasks.length !== 1 && 's'}
              </div>
            </div>
            
            <div className="p-6 relative z-10">
              <div className="mb-8 flex flex-col gap-4">
                  <div className="flex justify-between items-end mb-2">
                      <div>
                          <p className="text-xs text-theme-text-disabled uppercase tracking-widest font-bold mb-1 flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5" /> Estimated Total Effort
                          </p>
                          <p className="text-4xl font-light text-theme-text-primary tracking-tight">
                            {totalEstimatedMinutes ? (totalEstimatedMinutes / 60).toFixed(1) : 0}<span className="text-emerald-500 text-3xl font-normal ml-1">h</span>
                          </p>
                      </div>
                  </div>
                  
                  {/* Visual Timeline Bar */}
                  <div className="h-2 w-full bg-theme-bg-elevated rounded-full overflow-hidden flex gap-[2px] p-[1px]">
                     {subtasks.map((task, i) => {
                         const pct = totalEstimatedMinutes ? ((task.estimatedMinutes || 0) / totalEstimatedMinutes) * 100 : 0;
                         if (pct === 0) return null;
                         const colors = ['bg-emerald-400', 'bg-emerald-500', 'bg-teal-400', 'bg-cyan-500', 'bg-emerald-300'];
                         return (
                           <motion.div 
                             key={i} 
                             initial={{ width: 0 }}
                             animate={{ width: `${pct}%` }}
                             transition={{ duration: 1, delay: 0.2 + (i * 0.1), ease: "easeOut" }}
                             className={`${colors[i % colors.length]} rounded-full shadow-[0_0_10px_rgba(16,185,129,0.5)] transition-all hover:brightness-125 cursor-pointer`} 
                             title={`${task.title}: ${((task.estimatedMinutes||0)/60).toFixed(1)}h`} 
                           />
                         );
                     })}
                  </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {subtasks.map((task, idx) => (
                  <motion.div 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.1 * idx }}
                    key={idx} 
                    className="group flex flex-col h-full bg-[#121214] border border-theme-border-subtle/80 rounded-xl p-5 hover:border-emerald-500/30 hover:shadow-[0_0_30px_rgba(16,185,129,0.05)] hover:-translate-y-0.5 transition-all duration-300"
                  >
                    <div className="flex gap-4 h-full">
                      <div className="font-mono text-sm text-zinc-600 font-medium mt-0.5 group-hover:text-emerald-500/50 transition-colors">
                        {String(idx + 1).padStart(2, '0')}
                      </div>
                      <div className="flex-1 flex flex-col">
                        <div className="flex items-start justify-between gap-4 mb-2.5">
                          <h4 className="text-[15px] font-medium text-zinc-100 group-hover:text-emerald-50 transition-colors leading-snug">{task.title}</h4>
                          <div className="flex items-center gap-2 shrink-0">
                            {task.priority && (
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold tracking-wide border flex items-center gap-1 ${
                                task.priority === 'Critical' ? 'bg-red-500/10 text-red-400 border-red-500/20 shadow-[0_0_10px_rgba(239,68,68,0.2)]' :
                                task.priority === 'High' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20 shadow-[0_0_10px_rgba(245,158,11,0.1)]' :
                                'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                              }`}>
                                <AlertCircle className="w-3 h-3" />
                                {task.priority}
                              </span>
                            )}
                          </div>
                        </div>
                        {task.description && (
                          <p className="text-sm text-theme-text-muted leading-relaxed mb-5">{task.description}</p>
                        )}
                        
                        <div className="flex flex-wrap gap-6 text-xs bg-[#09090b] p-3 rounded-lg border border-theme-border-subtle/50 mt-auto">
                          <div className="flex items-center gap-2">
                              <div className="p-1.5 bg-theme-bg-overlay rounded">
                                <Clock className="w-3.5 h-3.5 text-theme-text-muted" />
                              </div>
                              <div className="flex flex-col">
                                <span className="text-zinc-600 text-[10px] uppercase font-bold tracking-wider">Effort</span>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                  <span className="text-zinc-200 font-medium text-sm">{(task.estimatedMinutes / 60).toFixed(1)}h</span>
                                  {task.estimateSource === 'manual' ? (
                                      <span className="text-[9px] text-amber-500 uppercase tracking-wider font-bold ml-1">Manual</span>
                                  ) : (
                                      <span className="text-[9px] text-emerald-500 uppercase tracking-wider font-bold ml-1">AI</span>
                                  )}
                                </div>
                              </div>
                          </div>
                          {task.affectedAreas && task.affectedAreas.length > 0 && (
                            <div className="flex items-center gap-2">
                                <div className="p-1.5 bg-theme-bg-overlay rounded">
                                  <Network className="w-3.5 h-3.5 text-theme-text-muted" />
                                </div>
                                <div className="flex flex-col">
                                  <span className="text-zinc-600 text-[10px] uppercase font-bold tracking-wider">Affected Areas</span>
                                  <span className="text-theme-text-muted font-mono text-[11px] truncate mt-0.5 max-w-[200px]">{task.affectedAreas.join(', ')}</span>
                                </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.section>
        )}

        {/* Strategic Directives */}
        {strategicDirectives && strategicDirectives.length > 0 && (
          <section>
            <h3 className="text-xs font-semibold text-emerald-500/80 uppercase tracking-wider mb-4">Strategic Directives</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {strategicDirectives.map((directive, idx) => (
                  <div key={idx} className="bg-emerald-500/5 rounded-lg p-4 border border-emerald-500/10">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-sm font-medium text-emerald-100">{directive.description}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${directive.priority === 'Critical' ? 'bg-red-500/20 text-red-400' : directive.priority === 'High' ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                        {directive.priority || 'Medium'}
                      </span>
                    </div>
                    {directive.category && (
                      <div className="mt-2 text-xs">
                        <span className="text-theme-text-disabled block mb-1">Category</span>
                        <span className="text-theme-text-secondary capitalize">{directive.category}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Checkpoints (What Must Be True) */}
          {checkpoints && checkpoints.length > 0 && (
            <section>
              <h3 className="text-xs font-semibold text-theme-text-disabled uppercase tracking-wider mb-4">What Must Be True</h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {checkpoints.map((chk, idx) => (
                  <div key={idx} className="bg-theme-bg-elevated/50 rounded-lg p-4 border border-theme-border-subtle/50 transition-all hover:bg-theme-bg-elevated">
                    <div 
                      className="flex items-start justify-between cursor-pointer"
                      onClick={() => toggleExpand(`chk-${idx}`)}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-zinc-600 font-mono text-sm">{String(idx + 1).padStart(2, '0')}</span>
                        <span className="text-zinc-200 text-sm font-medium">{chk.description}</span>
                      </div>
                      <div className="text-theme-text-disabled">
                        {expandedSection[`chk-${idx}`] ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </div>
                    </div>
                    
                    <AnimatePresence>
                      {expandedSection[`chk-${idx}`] && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="pt-4 mt-4 border-t border-theme-border-subtle/50 grid grid-cols-2 gap-4">
                            <div>
                              <p className="text-xs text-theme-text-disabled mb-1">Expected Outcome</p>
                              <p className="text-sm text-theme-text-secondary">{chk.expectedOutcome || "N/A"}</p>
                            </div>
                            <div>
                              <p className="text-xs text-theme-text-disabled mb-1">Verification Method</p>
                              <p className="text-sm text-theme-text-secondary">{chk.verificationMethod || "N/A"}</p>
                            </div>
                            <div className="col-span-2">
                              <p className="text-xs text-theme-text-disabled mb-1">Evidence Required</p>
                              <div className="flex gap-2 mt-2">
                                {chk.evidenceRequirements?.map((ev, i) => (
                                  <span key={i} className="px-2 py-1 rounded bg-theme-bg-overlay/80 text-theme-text-secondary text-xs">{ev}</span>
                                ))}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>
            </section>
          )}

        {/* Requirements */}
        {requirements && requirements.length > 0 && (
          <section>
            <h3 className="text-xs font-semibold text-theme-text-disabled uppercase tracking-wider mb-4">Requirements</h3>
            <div className="space-y-3">
              {requirements.map((req, idx) => (
                <div key={idx} className="bg-theme-bg-elevated/30 rounded-lg p-4 border border-theme-border-subtle/30">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-sm font-medium text-zinc-200">{req.description}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${req.priority === 'Required' ? 'bg-red-500/10 text-red-400' : 'bg-theme-bg-overlay text-theme-text-muted'}`}>
                      {req.priority || 'Suggested'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-3 text-xs">
                    {req.expectedOutcome && (
                      <div>
                        <span className="text-theme-text-disabled block mb-1">Expected Outcome</span>
                        <span className="text-theme-text-secondary">{req.expectedOutcome}</span>
                      </div>
                    )}
                    {req.verificationMethod && (
                      <div>
                        <span className="text-theme-text-disabled block mb-1">Verification Method</span>
                        <span className="text-theme-text-secondary">{req.verificationMethod}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Expected Behaviors */}
        {expectedBehaviors && expectedBehaviors.length > 0 && (
          <section>
            <h3 className="text-xs font-semibold text-theme-text-disabled uppercase tracking-wider mb-4">Expected Behaviors</h3>
            <div className="grid gap-3">
              {expectedBehaviors.map((eb, idx) => (
                <div key={idx} className="flex gap-4 p-3 bg-theme-bg-elevated/40 rounded-lg border border-theme-border-subtle/50 text-sm">
                  <div className="flex-1">
                    <span className="text-theme-text-disabled block text-xs mb-1">Condition</span>
                    <span className="text-theme-text-secondary">{eb.condition}</span>
                  </div>
                  <div className="w-px bg-theme-bg-overlay"></div>
                  <div className="flex-1">
                    <span className="text-theme-text-disabled block text-xs mb-1">Expected Behavior</span>
                    <span className="text-theme-text-secondary">{eb.expectedBehavior}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}



        <div className="grid grid-cols-2 gap-8">
          {/* Edge Cases */}
          <section>
            <h3 className="text-xs font-semibold text-theme-text-disabled uppercase tracking-wider mb-4">Edge Cases</h3>
            <div className="space-y-2">
              {edgeCases?.map((ec, idx) => (
                <div key={idx} className="flex justify-between items-center py-2 border-b border-theme-border-subtle/50 last:border-0">
                  <span className="text-sm text-theme-text-secondary">{ec.description}</span>
                  <span className={`text-xs ${ec.required ? 'text-theme-text-muted' : 'text-zinc-600'}`}>
                    {ec.required ? 'Required' : 'Suggested'}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Evidence */}
          <section>
            <h3 className="text-xs font-semibold text-theme-text-disabled uppercase tracking-wider mb-4">Evidence</h3>
            <div className="space-y-2">
              {evidenceRequirements?.map((ev, idx) => (
                <div key={idx} className="flex items-center gap-2 py-2 text-sm text-theme-text-secondary">
                  <CheckCircle2 className="w-4 h-4 text-zinc-600" />
                  <span>{ev.description}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Test Expectations */}
        <section>
          <h3 className="text-xs font-semibold text-theme-text-disabled uppercase tracking-wider mb-4">Test Expectations</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {testExpectations?.map((te, idx) => (
              <div key={idx} className="bg-theme-bg-elevated/30 rounded-lg p-5 border border-theme-border-subtle/30 text-sm text-theme-text-secondary flex flex-col justify-center">
                <span className="block font-medium text-zinc-200 mb-2">{te.description}</span>
                {te.expectedEvidence && te.expectedEvidence.length > 0 && (
                  <div className="flex gap-2 flex-wrap">
                    {te.expectedEvidence.map((ev, i) => (
                      <span key={i} className="text-xs text-theme-text-disabled bg-theme-bg-overlay/50 px-2 py-1 rounded uppercase tracking-wider">
                        {ev}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Verification Rules */}
        {verificationRules && verificationRules.length > 0 && (
          <section>
            <h3 className="text-xs font-semibold text-theme-text-disabled uppercase tracking-wider mb-4">Verification Rules</h3>
            <div className="space-y-2">
              {verificationRules.map((vr, idx) => (
                <div key={idx} className="flex justify-between items-center py-2 px-4 bg-theme-bg-elevated/30 rounded-lg border border-theme-border-subtle/30 text-sm">
                  <span className="text-theme-text-secondary font-mono text-xs">{vr.type}</span>
                  <span className={`text-xs ${vr.mandatory ? 'text-red-400' : 'text-theme-text-disabled'}`}>
                    {vr.mandatory ? 'Mandatory' : 'Optional'}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Custom Fields */}
        {customFields && customFields.length > 0 && (
          <section>
            <h3 className="text-xs font-semibold text-theme-text-disabled uppercase tracking-wider mb-4">Custom Fields</h3>
            <div className="grid grid-cols-2 gap-4">
              {customFields.map((cf, idx) => (
                <div key={idx} className="bg-theme-bg-elevated/30 rounded-lg p-4 border border-theme-border-subtle/30">
                  <span className="block text-xs text-theme-text-disabled mb-1">{cf.key}</span>
                  <span className="block text-sm text-theme-text-secondary">{cf.value}</span>
                </div>
              ))}
            </div>
          </section>
        )}

      </div>

      {/* Footer Actions */}
      <div className="p-4 border-t border-theme-border-subtle bg-theme-bg-elevated/20 flex items-center justify-between">
        <div className="flex items-center gap-4 text-theme-text-disabled text-xs">
          {contract.source === 'ai' && <span>By Shastra Ai</span>}
          {contract.source === 'hybrid' && <span>Modified by human</span>}
        </div>
        
        {error && (
          <div className="absolute bottom-16 right-4 bg-red-500/10 border border-red-500/20 text-red-400 px-3 py-1.5 rounded-lg text-xs font-medium">
            {error}
          </div>
        )}

        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsEditing(true)}
            className="p-2 text-theme-text-muted hover:text-zinc-200 hover:bg-theme-bg-overlay rounded transition-colors"
            title="Edit Contract"
          >
            <PenLine className="w-4 h-4" />
          </button>
          
          {(myRole === 'admin' || myRole === 'leader') && (status === 'DRAFT' || status === 'REVIEW_REQUIRED') && (
            <button 
              onClick={handleDelete}
              className="p-2 text-theme-text-muted hover:text-red-400 hover:bg-red-500/10 rounded transition-colors"
              title="Delete Contract"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}

          {(myRole === 'admin' || myRole === 'leader') && (
            <button 
              onClick={() => setShowRegenerateConfirm(true)}
              disabled={loading || generationState !== null}
              className={`p-2 rounded transition-colors ${generationState !== null ? 'text-zinc-600 cursor-not-allowed' : 'text-theme-text-muted hover:text-zinc-200 hover:bg-theme-bg-overlay'}`}
              title={generationState !== null ? "Generating..." : "Regenerate"}
            >
              <History className={`w-4 h-4 ${generationState !== null ? 'animate-spin' : ''}`} />
            </button>
          )}
          
          {(status === 'DRAFT' || status === 'REVIEW_REQUIRED') && (
            <button
              onClick={handleApprove}
              disabled={isApproving}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${isApproving ? 'bg-theme-bg-overlay text-theme-text-disabled cursor-not-allowed' : 'bg-zinc-100 text-zinc-900 hover:bg-white'}`}
            >
              {isApproving ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Approving...
                </>
              ) : contract.version > 1 ? "Approve Changes" : "Approve Draft"}
            </button>
          )}
        </div>
      </div>
      </div>

      <DeleteConfirmModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={confirmDelete}
        itemType="Verification Contract"
        itemName="Draft Contract"
        loading={loading}
      />

      <DeleteConfirmModal
        isOpen={showRegenerateConfirm}
        onClose={() => setShowRegenerateConfirm(false)}
        onConfirm={handleGenerate}
        itemType="Verification Contract"
        itemName="Regenerate Contract (This will replace your current edits with a newly generated AI draft)"
        loading={loading}
      />
    </div>
  );
};

export default VerificationContractView;
