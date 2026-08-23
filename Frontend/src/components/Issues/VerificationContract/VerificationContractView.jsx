import React, { useState, useEffect } from 'react';
import { generateContract, getCurrentContract, approveContract, updateContract } from "../../../api/verificationContract.api";
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, CheckCircle2, AlertTriangle, ChevronDown, ChevronUp, History, PenLine } from 'lucide-react';
import ContractEditor from "./ContractEditor";

const VerificationContractView = ({ teamId, issueId, myRole }) => {
  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedSection, setExpandedSection] = useState({});
  const [cooldown, setCooldown] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isApproving, setIsApproving] = useState(false);

  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const fetchContract = async () => {
    try {
      setLoading(true);
      const data = await getCurrentContract(teamId, issueId);
      setContract(data.contract || null);
      setError(null);
    } catch (err) {
      setError("Failed to fetch contract.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContract();
    // In a real scenario, we might poll if it's currently generating
  }, [teamId, issueId]);

  const toggleExpand = (id) => {
    setExpandedSection(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleGenerate = async () => {
    if (cooldown > 0) return;
    try {
      setLoading(true);
      await generateContract(teamId, issueId);
      
      setCooldown(60); // Start 60 second cooldown on success
      
      let attempts = 0;
      const poll = async () => {
        try {
          const data = await getCurrentContract(teamId, issueId);
          if (data.contract) {
            setContract(data.contract);
            setError(null);
            setLoading(false);
          } else if (attempts < 10) {
            attempts++;
            setTimeout(poll, 3000); // Poll every 3s up to 10 times
          } else {
            setContract(null);
            setLoading(false);
            setError("Generation timed out or failed. Please try again.");
          }
        } catch (err) {
          setError("Failed to fetch contract.");
          setLoading(false);
        }
      };
      
      setTimeout(poll, 3000);
    } catch (err) {
      if (err.response?.status === 429) {
        setError(err.response.data.error || "Please wait 60 seconds before generating again.");
        setCooldown(60); // Set cooldown if backend rate limit hit
      } else {
        setError("Failed to request generation.");
      }
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    try {
      setIsApproving(true);
      await approveContract(teamId, issueId);
      await fetchContract();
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
      await fetchContract();
    } catch (err) {
      setError("Failed to save changes.");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading && !contract) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-zinc-400">
        <Loader2 className="w-6 h-6 animate-spin mb-4 text-zinc-500" />
        <p className="text-sm">Retrieving Verification Contract...</p>
      </div>
    );
  }

  if (!contract) {
    return (
      <div className="bg-zinc-900/50 rounded-xl p-8 border border-zinc-800/50 flex flex-col items-center text-center">
        <h3 className="text-lg font-medium text-zinc-200 mb-2">No Verification Contract</h3>
        <p className="text-sm text-zinc-400 max-w-md mb-6">
          A verification contract defines exactly what must be true for this issue to be considered complete.
        </p>
        {myRole === 'admin' || myRole === 'leader' ? (
          <button
            onClick={handleGenerate}
            disabled={loading || cooldown > 0}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${loading || cooldown > 0 ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' : 'bg-zinc-100 text-zinc-900 hover:bg-white'}`}
          >
            {loading ? "Generating..." : cooldown > 0 ? `Wait ${cooldown}s...` : "Generate Contract"}
          </button>
        ) : (
          <p className="text-sm font-medium text-amber-500/80 bg-amber-500/10 px-4 py-2 rounded-lg border border-amber-500/20">
            Only Project Managers (Admin/Leader) can generate the Verification Contract.
          </p>
        )}
      </div>
    );
  }

  if (isEditing) {
    return (
      <div className="h-full overflow-y-auto p-4 custom-scrollbar">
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
    requirements,
    checkpoints,
    edgeCases,
    evidenceRequirements,
    testExpectations,
    ambiguities
  } = contract;

  return (
    <div className="bg-[#0D0D0E] rounded-xl overflow-hidden border border-zinc-800">
      {/* Header */}
      <div className="p-6 border-b border-zinc-800 flex items-start justify-between bg-zinc-900/20">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h2 className="text-lg font-medium text-zinc-100">Verification Contract</h2>
            <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-zinc-800 text-zinc-300">
              v{version}
            </span>
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
              status === 'ACTIVE' || status === 'APPROVED' ? 'bg-emerald-500/10 text-emerald-400' :
              status === 'DRAFT' ? 'bg-amber-500/10 text-amber-400' : 'bg-zinc-800 text-zinc-400'
            }`}>
              {status.replace('_', ' ')}
            </span>
          </div>
          <p className="text-sm text-zinc-500">
            Defines the exact requirements and evidence needed to verify this issue.
          </p>
        </div>

        <div className="flex flex-col items-end">
          <div className="text-3xl font-light text-zinc-100 mb-1">{readinessScore}%</div>
          <div className="text-xs text-zinc-500 uppercase tracking-wider">Readiness</div>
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
                <li key={idx} className="text-sm text-zinc-300 flex items-start gap-2">
                  <span className="text-amber-500/50 mt-1">•</span>
                  <span>{amb}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Checkpoints */}
        <section>
          <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-4">What Must Be True</h3>
          <div className="space-y-3">
            {checkpoints?.map((chk, idx) => (
              <div key={idx} className="bg-zinc-900/50 rounded-lg p-4 border border-zinc-800/50 transition-all hover:bg-zinc-900">
                <div 
                  className="flex items-start justify-between cursor-pointer"
                  onClick={() => toggleExpand(`chk-${idx}`)}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-zinc-600 font-mono text-sm">{String(idx + 1).padStart(2, '0')}</span>
                    <span className="text-zinc-200 text-sm font-medium">{chk.description}</span>
                  </div>
                  <div className="text-zinc-500">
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
                      <div className="pt-4 mt-4 border-t border-zinc-800/50 grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-zinc-500 mb-1">Expected Outcome</p>
                          <p className="text-sm text-zinc-300">{chk.expectedOutcome || "N/A"}</p>
                        </div>
                        <div>
                          <p className="text-xs text-zinc-500 mb-1">Verification Method</p>
                          <p className="text-sm text-zinc-300">{chk.verificationMethod || "N/A"}</p>
                        </div>
                        <div className="col-span-2">
                          <p className="text-xs text-zinc-500 mb-1">Evidence Required</p>
                          <div className="flex gap-2 mt-2">
                            {chk.evidenceRequirements?.map((ev, i) => (
                              <span key={i} className="px-2 py-1 rounded bg-zinc-800/80 text-zinc-300 text-xs">{ev}</span>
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

        <div className="grid grid-cols-2 gap-8">
          {/* Edge Cases */}
          <section>
            <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-4">Edge Cases</h3>
            <div className="space-y-2">
              {edgeCases?.map((ec, idx) => (
                <div key={idx} className="flex justify-between items-center py-2 border-b border-zinc-800/50 last:border-0">
                  <span className="text-sm text-zinc-300">{ec.description}</span>
                  <span className={`text-xs ${ec.required ? 'text-zinc-400' : 'text-zinc-600'}`}>
                    {ec.required ? 'Required' : 'Suggested'}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Evidence */}
          <section>
            <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-4">Evidence</h3>
            <div className="space-y-2">
              {evidenceRequirements?.map((ev, idx) => (
                <div key={idx} className="flex items-center gap-2 py-2 text-sm text-zinc-300">
                  <CheckCircle2 className="w-4 h-4 text-zinc-600" />
                  <span>{ev.description}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Test Expectations */}
        <section>
          <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-4">Test Expectations</h3>
          <div className="bg-zinc-900/30 rounded-lg p-5 border border-zinc-800/30">
            <ul className="space-y-4">
              {testExpectations?.map((te, idx) => (
                <li key={idx} className="text-sm text-zinc-300">
                  <span className="block font-medium text-zinc-200 mb-1">{te.description}</span>
                  <div className="flex gap-2 flex-wrap">
                    {te.expectedEvidence?.map((ev, i) => (
                      <span key={i} className="text-xs text-zinc-500 bg-zinc-800/50 px-2 py-1 rounded">
                        {ev}
                      </span>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

      </div>

      {/* Footer Actions */}
      <div className="p-4 border-t border-zinc-800 bg-zinc-900/20 flex items-center justify-between">
        <div className="flex items-center gap-4 text-zinc-500 text-xs">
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
            className="p-2 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded transition-colors"
            title="Edit Contract"
          >
            <PenLine className="w-4 h-4" />
          </button>
          {(myRole === 'admin' || myRole === 'leader') && (
            <button 
              onClick={handleGenerate}
              disabled={loading || cooldown > 0}
              className={`p-2 rounded transition-colors ${cooldown > 0 ? 'text-zinc-600 cursor-not-allowed' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'}`}
              title={cooldown > 0 ? `Wait ${cooldown}s` : "Regenerate"}
            >
              <History className="w-4 h-4" />
              {cooldown > 0 && <span className="absolute -mt-8 -ml-2 text-[10px] bg-black px-1.5 rounded text-amber-400">{cooldown}s</span>}
            </button>
          )}
          
          {(status === 'DRAFT' || status === 'REVIEW_REQUIRED') && (
            <button
              onClick={handleApprove}
              disabled={isApproving}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${isApproving ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' : 'bg-zinc-100 text-zinc-900 hover:bg-white'}`}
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
  );
};

export default VerificationContractView;
