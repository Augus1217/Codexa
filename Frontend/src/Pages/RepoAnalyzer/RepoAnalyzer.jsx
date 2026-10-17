import { useState, useEffect, useCallback, useRef } from "react";
import axios from "axios";
import BASE_URL from "../auth/baseURL";
import { useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import RepoSelector from "./components/RepoSelector";
import ScanHeader from "./components/ScanHeader";
import SeverityBar from "./components/SeverityBar";
import FindingsList from "./components/FindingsList";
import FindingDetail from "./components/FindingDetail";
import ScanProgress from "./components/ScanProgress";
import ScanHistory from "./components/ScanHistory";

const RepoAnalyzer = () => {
  const user = useSelector((store) => store?.user?.user?.DATA);

  // State
  const [repositories, setRepositories] = useState([]);
  const [selectedRepo, setSelectedRepo] = useState(null);
  const [currentScan, setCurrentScan] = useState(null);
  const [findings, setFindings] = useState([]);
  const [selectedFinding, setSelectedFinding] = useState(null);
  const [scanHistory, setScanHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState(null);
  const [showHistory, setShowHistory] = useState(false);
  const [scanProgress, setScanProgress] = useState(null);
  const [activeFilters, setActiveFilters] = useState({ severity: null, scanner: null });
  const eventSourceRef = useRef(null);

  // Fetch repositories
  useEffect(() => {
    fetchRepositories();
  }, []);

  const fetchRepositories = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${BASE_URL}/repo-analyzer/repositories`, {
        withCredentials: true,
      });
      setRepositories(res.data.repositories || []);
      if (res.data.repositories?.length > 0) {
        const first = res.data.repositories[0];
        setSelectedRepo(first);
        if (first.lastScan) {
          await fetchScan(first.lastScan.lastScanId);
        }
      }
    } catch (err) {
      console.error("Failed to fetch repositories:", err);
      setError("Failed to load repositories. Please check your GitHub connection.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch a specific scan result
  const fetchScan = async (scanId) => {
    try {
      const res = await axios.get(`${BASE_URL}/repo-analyzer/scans/${scanId}`, {
        withCredentials: true,
      });
      setCurrentScan(res.data.scan);

      if (res.data.scan.status === "completed") {
        await fetchFindings(scanId);
      }
    } catch (err) {
      console.error("Failed to fetch scan:", err);
    }
  };

  // Fetch findings for a scan
  const fetchFindings = async (scanId, filters = {}) => {
    try {
      const params = new URLSearchParams();
      if (filters.severity) params.append("severity", filters.severity);
      if (filters.scanner) params.append("scanner", filters.scanner);
      params.append("limit", "100");

      const res = await axios.get(
        `${BASE_URL}/repo-analyzer/scans/${scanId}/findings?${params}`,
        { withCredentials: true }
      );
      setFindings(res.data.findings || []);
    } catch (err) {
      console.error("Failed to fetch findings:", err);
    }
  };

  // Fetch scan history
  const fetchScanHistory = async (repoId) => {
    try {
      const res = await axios.get(
        `${BASE_URL}/repo-analyzer/repositories/${repoId}/scans`,
        { withCredentials: true }
      );
      setScanHistory(res.data.scans || []);
    } catch (err) {
      console.error("Failed to fetch scan history:", err);
    }
  };

  // Start a new scan
  const handleStartScan = async () => {
    if (!selectedRepo || scanning) return;

    try {
      setScanning(true);
      setError(null);
      setFindings([]);
      setSelectedFinding(null);

      const res = await axios.post(
        `${BASE_URL}/repo-analyzer/scans`,
        {
          repositoryId: selectedRepo._id,
          branch: selectedRepo.defaultBranch || "main",
          aiTriageEnabled: false,
        },
        { withCredentials: true }
      );

      const scanId = res.data.scanId;
      setCurrentScan({ _id: scanId, status: "queued", stages: [] });

      // Connect SSE for progress
      connectSSE(scanId);
    } catch (err) {
      setScanning(false);
      if (err.response?.status === 409) {
        setError("A scan is already in progress for this repository.");
        if (err.response.data?.scanId) {
          connectSSE(err.response.data.scanId);
        }
      } else {
        setError(err.response?.data?.error || "Failed to start scan");
      }
    }
  };

  // Connect to SSE for scan progress
  const connectSSE = useCallback((scanId) => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    setScanning(true);

    // Use polling instead of EventSource since we need cookies
    const pollInterval = setInterval(async () => {
      try {
        const res = await axios.get(
          `${BASE_URL}/repo-analyzer/scans/${scanId}`,
          { withCredentials: true }
        );
        const scan = res.data.scan;
        setCurrentScan(scan);
        setScanProgress({
          status: scan.status,
          stages: scan.stages,
          toolResults: scan.toolResults,
          summary: scan.summary,
          languages: scan.languages,
          frameworks: scan.frameworks,
          error: scan.error,
        });

        if (["completed", "failed", "cancelled"].includes(scan.status)) {
          clearInterval(pollInterval);
          eventSourceRef.current = null;
          setScanning(false);
          if (scan.status === "completed") {
            await fetchFindings(scanId);
          }
          if (scan.status === "failed") {
            setError(scan.error || "Scan failed");
          }
        }
      } catch {
        // Polling failure — retry next interval
      }
    }, 2000);

    eventSourceRef.current = { close: () => clearInterval(pollInterval) };
  }, []);

  // Cancel scan
  const handleCancelScan = async () => {
    if (!currentScan) return;
    try {
      await axios.post(
        `${BASE_URL}/repo-analyzer/scans/${currentScan._id}/cancel`,
        {},
        { withCredentials: true }
      );
      setScanning(false);
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
      setCurrentScan((prev) => ({ ...prev, status: "cancelled" }));
    } catch (err) {
      console.error("Failed to cancel scan:", err);
    }
  };

  // Update finding (dismiss, false positive)
  const handleUpdateFinding = async (findingId, updates) => {
    try {
      await axios.patch(
        `${BASE_URL}/repo-analyzer/findings/${findingId}`,
        updates,
        { withCredentials: true }
      );
      // Refresh findings
      if (currentScan) {
        await fetchFindings(currentScan._id, activeFilters);
      }
      setSelectedFinding(null);
    } catch (err) {
      console.error("Failed to update finding:", err);
    }
  };

  // Handle repo selection change
  const handleRepoChange = async (repo) => {
    setSelectedRepo(repo);
    setCurrentScan(null);
    setFindings([]);
    setSelectedFinding(null);
    setError(null);
    setScanProgress(null);

    if (repo.lastScan) {
      await fetchScan(repo.lastScan.lastScanId);
    }
  };

  // Handle filter changes
  const handleFilterChange = (filters) => {
    setActiveFilters(filters);
    if (currentScan?.status === "completed") {
      fetchFindings(currentScan._id, filters);
    }
  };

  // Handle history view
  const handleShowHistory = () => {
    if (selectedRepo) {
      fetchScanHistory(selectedRepo._id);
      setShowHistory(true);
    }
  };

  // Cleanup SSE on unmount
  useEffect(() => {
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, []);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen p-6">
        <div className="max-w-6xl mx-auto space-y-4">
          <div className="h-8 w-48 bg-theme-bg-tertiary rounded-lg animate-pulse" />
          <div className="h-24 bg-theme-bg-tertiary rounded-xl animate-pulse" />
          <div className="h-12 bg-theme-bg-tertiary rounded-lg animate-pulse" />
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-theme-bg-tertiary rounded-lg animate-pulse" style={{ animationDelay: `${i * 100}ms` }} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-6 pb-20">
      <div className="max-w-6xl mx-auto">
        {/* Page title */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex items-center gap-3 mb-1">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500/20 to-red-500/20 flex items-center justify-center border border-orange-500/10">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-orange-400">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            </div>
            <h1 className="text-xl font-semibold text-theme-text-primary">Repo Analyzer</h1>
          </div>
          <p className="text-sm text-theme-text-muted ml-11">
            Security vulnerabilities, dependency risks, and code quality insights.
          </p>
        </motion.div>

        {/* Repository selector */}
        {repositories.length > 0 && (
          <RepoSelector
            repositories={repositories}
            selected={selectedRepo}
            onSelect={handleRepoChange}
          />
        )}

        {/* No repos state */}
        {repositories.length === 0 && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <div className="w-16 h-16 rounded-2xl bg-theme-bg-tertiary flex items-center justify-center mx-auto mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-theme-text-muted">
                <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                <path d="M9 18c-4.51 2-5-2-7-2" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-theme-text-primary mb-2">No repositories found</h3>
            <p className="text-sm text-theme-text-muted max-w-sm mx-auto">
              Connect a GitHub repository through your project settings to start scanning for security issues.
            </p>
          </motion.div>
        )}

        {/* Main content */}
        {selectedRepo && (
          <>
            {/* Scan header with action */}
            <ScanHeader
              repo={selectedRepo}
              scan={currentScan}
              scanning={scanning}
              onStartScan={handleStartScan}
              onCancelScan={handleCancelScan}
              onShowHistory={handleShowHistory}
            />

            {/* Error banner */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-4 px-4 py-3 rounded-xl bg-red-500/8 border border-red-500/15 text-red-400 text-sm flex items-center gap-3"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" x2="12" y1="8" y2="12" />
                    <line x1="12" x2="12.01" y1="16" y2="16" />
                  </svg>
                  <span className="flex-1">{error}</span>
                  <button onClick={() => setError(null)} className="text-red-400/60 hover:text-red-400 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" x2="6" y1="6" y2="18" /><line x1="6" x2="18" y1="6" y2="18" /></svg>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Scan progress (when scanning) */}
            <AnimatePresence>
              {scanning && scanProgress && (
                <ScanProgress
                  progress={scanProgress}
                  onCancel={handleCancelScan}
                />
              )}
            </AnimatePresence>

            {/* Results (when complete) */}
            {currentScan?.status === "completed" && (
              <>
                {/* Severity summary bar */}
                <SeverityBar
                  summary={currentScan.summary}
                  activeFilters={activeFilters}
                  onFilterChange={handleFilterChange}
                  toolResults={currentScan.toolResults}
                />

                {/* Findings list */}
                <FindingsList
                  findings={findings}
                  onSelect={setSelectedFinding}
                  selectedId={selectedFinding?._id}
                />
              </>
            )}

            {/* No scan state */}
            {!currentScan && !scanning && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-16"
              >
                <div className="w-14 h-14 rounded-2xl bg-theme-bg-tertiary flex items-center justify-center mx-auto mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-theme-text-muted">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
                  </svg>
                </div>
                <p className="text-theme-text-muted text-sm">
                  Run a scan to analyze this repository for security issues.
                </p>
              </motion.div>
            )}
          </>
        )}

        {/* Finding detail drawer */}
        <AnimatePresence>
          {selectedFinding && (
            <FindingDetail
              finding={selectedFinding}
              onClose={() => setSelectedFinding(null)}
              onUpdate={handleUpdateFinding}
            />
          )}
        </AnimatePresence>

        {/* Scan history drawer */}
        <AnimatePresence>
          {showHistory && (
            <ScanHistory
              scans={scanHistory}
              onClose={() => setShowHistory(false)}
              onSelectScan={(scan) => {
                setShowHistory(false);
                setCurrentScan(scan);
                if (scan.status === "completed") {
                  fetchFindings(scan._id);
                }
              }}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default RepoAnalyzer;
