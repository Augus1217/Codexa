import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Lock, Sparkles, TrendingUp, ShieldCheck, Cpu, Target, MessageSquare, AlertCircle, RefreshCw } from 'lucide-react';
import BASE_URL from '@/Pages/auth/baseURL';

const IntelligenceCard = ({ title, data, icon, displayUnlocked }) => {
    if (!data) return null;

    if (!displayUnlocked || data.locked) {
        return (
            <div className="bg-[#0a0a0a] border border-[#212121] rounded-3xl p-6 flex flex-col justify-between opacity-70 relative overflow-hidden group">
                <div className="absolute inset-0 bg-theme-bg-primary/40 z-10 flex flex-col items-center justify-center backdrop-blur-[2px]">
                    <Lock className="w-8 h-8 text-theme-text-disabled mb-2" />
                    <span className="text-sm font-bold text-theme-text-muted">Locked until 90% completeness</span>
                </div>
                <div>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-xl bg-theme-bg-primary border border-[#212121] flex items-center justify-center text-theme-text-primary">
                            {icon}
                        </div>
                        <h4 className="text-xl font-bold text-theme-text-secondary">{title}</h4>
                    </div>
                    <div className="h-24 bg-[#121212] rounded-xl border border-theme-border-subtle animate-pulse"></div>
                </div>
            </div>
        );
    }

    const { score, explanation } = data;
    
    // Determine color based on score
    let scoreColor = "text-red-500";
    let scoreLabel = "Needs Attention";
    if (score >= 40) { scoreColor = "text-orange-500"; scoreLabel = "Developing"; }
    if (score >= 60) { scoreColor = "text-yellow-500"; scoreLabel = "Good Foundation"; }
    if (score >= 75) { scoreColor = "text-green-500"; scoreLabel = "Strong"; }
    if (score >= 90) { scoreColor = "text-emerald-400"; scoreLabel = "Excellent"; }

    return (
        <div className="bg-[#0a0a0a] border border-[#212121] hover:border-theme-border-subtle hover:bg-[#121212] rounded-3xl p-6 transition-all duration-300 flex flex-col gap-4">
            <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-theme-bg-primary border border-[#212121] flex items-center justify-center text-theme-text-primary">
                        {icon}
                    </div>
                    <div>
                        <h4 className="text-xl font-extrabold text-theme-text-primary">{title}</h4>
                        <span className={`text-sm font-bold ${scoreColor}`}>{score} — {scoreLabel}</span>
                    </div>
                </div>
            </div>
            
            <div className="mt-2">
                <span className="text-xs font-bold text-theme-text-disabled uppercase tracking-wider block mb-1">Why this matters</span>
                <p className="text-sm text-theme-text-secondary">{explanation?.whyThisMatters}</p>
            </div>

            <div className="flex flex-col gap-2 mt-2">
                {explanation?.strengths?.length > 0 && (
                    <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-3">
                        <span className="text-xs font-bold text-green-500 uppercase tracking-wider block mb-1">Strong</span>
                        <ul className="text-sm text-theme-text-secondary list-disc pl-4 space-y-1">
                            {explanation.strengths.slice(0, 2).map((s, i) => <li key={i}>{s}</li>)}
                        </ul>
                    </div>
                )}
                {explanation?.weaknesses?.length > 0 && (
                    <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-3">
                        <span className="text-xs font-bold text-orange-500 uppercase tracking-wider block mb-1">Needs Attention</span>
                        <ul className="text-sm text-theme-text-secondary list-disc pl-4 space-y-1">
                            {explanation.weaknesses.slice(0, 2).map((w, i) => <li key={i}>{w}</li>)}
                        </ul>
                    </div>
                )}
            </div>

            {explanation?.recommendations?.length > 0 && (
                <div className="mt-2 pt-4 border-t border-[#212121]">
                    <span className="text-xs font-bold text-theme-text-disabled uppercase tracking-wider block mb-1">Recommended Next Step</span>
                    <p className="text-sm text-theme-text-secondary flex items-start gap-2">
                        <TrendingUp className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
                        {explanation.recommendations[0]}
                    </p>
                </div>
            )}
        </div>
    );
};

const CareerIntelligenceModule = () => {
    const [intelligence, setIntelligence] = useState(null);
    const [meta, setMeta] = useState(null);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [error, setError] = useState(null);

    const fetchIntelligence = async () => {
        try {
            const res = await axios.get(`${BASE_URL}/resume/career-intelligence`, { withCredentials: true });
            if (res.data.success) {
                setIntelligence(res.data.data);
                setMeta(res.data.meta);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchIntelligence();
    }, []);

    const handleGenerate = async () => {
        setGenerating(true);
        setError(null);
        try {
            const res = await axios.post(`${BASE_URL}/resume/career-intelligence/generate`, {}, { withCredentials: true });
            if (res.data.success) {
                await fetchIntelligence();
            }
        } catch (err) {
            setError(err.response?.data?.message || "Failed to generate intelligence");
        } finally {
            setGenerating(false);
        }
    };

    if (loading) {
        return <div className="text-theme-text-disabled animate-pulse text-center py-10 mt-16 border-t border-theme-border-subtle">Loading Career Intelligence...</div>;
    }

    const { generationAllowed, displayUnlocked, completenessScore } = meta || {};

    const hasGeneratedData = intelligence && Object.keys(intelligence).some(k => k !== 'profileCompleteness');

    return (
        <div className="mt-16 border-t border-theme-border-subtle pt-16">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-theme-text-disabled block">AI Analysis</span>
                    <h3 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-theme-text-primary flex items-center gap-3">
                        Career Intelligence <Sparkles className="w-6 h-6 text-yellow-500" />
                    </h3>
                    <p className="text-theme-text-muted mt-2 max-w-2xl">
                        Evidence-backed analysis of your career readiness. We evaluate your actual profile data against industry expectations to provide actionable insights.
                    </p>
                </div>

                {!hasGeneratedData && generationAllowed && (
                    <button 
                        onClick={handleGenerate}
                        disabled={generating}
                        className="bg-white hover:bg-zinc-200 text-black font-bold px-6 py-3 rounded-2xl flex items-center gap-2 transition-all disabled:opacity-50"
                    >
                        {generating ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                        {generating ? "Generating Analysis..." : "Generate Analysis"}
                    </button>
                )}
            </div>

            {error && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl flex items-center gap-2 mb-6">
                    <AlertCircle className="w-5 h-5" /> {error}
                </div>
            )}

            {!generationAllowed && !hasGeneratedData && (
                <div className="bg-[#121212] border border-[#212121] rounded-3xl p-8 text-center flex flex-col items-center justify-center py-16">
                    <Lock className="w-12 h-12 text-zinc-600 mb-4" />
                    <h4 className="text-2xl font-bold text-theme-text-primary mb-2">Analysis Locked</h4>
                    <p className="text-theme-text-muted max-w-md mx-auto mb-6">
                        Complete at least 80% of your profile to generate Career Intelligence. You are currently at {completenessScore}%.
                    </p>
                </div>
            )}

            {hasGeneratedData && !displayUnlocked && (
                 <div className="bg-[#121212] border border-[#212121] rounded-3xl p-6 mb-8 flex items-start gap-4">
                     <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center shrink-0">
                        <Lock className="w-6 h-6 text-blue-500" />
                     </div>
                     <div>
                         <h4 className="text-lg font-bold text-theme-text-primary">Your Analysis is Ready</h4>
                         <p className="text-theme-text-muted">
                             Reach 90% profile completeness to unlock the detailed insights and scores below. You are currently at {completenessScore}%.
                         </p>
                     </div>
                 </div>
            )}

            {hasGeneratedData && (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    <IntelligenceCard title="Profile Strength" data={intelligence.profileStrength} icon={<ShieldCheck />} displayUnlocked={displayUnlocked} />
                    <IntelligenceCard title="Technical Readiness" data={intelligence.technicalReadiness} icon={<Cpu />} displayUnlocked={displayUnlocked} />
                    <IntelligenceCard title="Project Evidence" data={intelligence.projectEvidence} icon={<Target />} displayUnlocked={displayUnlocked} />
                    <IntelligenceCard title="Job Alignment" data={intelligence.jobAlignment} icon={<TrendingUp />} displayUnlocked={displayUnlocked} />
                    <IntelligenceCard title="Interview Readiness" data={intelligence.interviewReadiness} icon={<Sparkles />} displayUnlocked={displayUnlocked} />
                    <IntelligenceCard title="Communication" data={intelligence.communication} icon={<MessageSquare />} displayUnlocked={displayUnlocked} />
                </div>
            )}
        </div>
    );
};

export default CareerIntelligenceModule;
