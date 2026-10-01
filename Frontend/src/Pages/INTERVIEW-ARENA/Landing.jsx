import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import ShortPreview from './MediumPreview';
import { motion, AnimatePresence } from 'framer-motion';
import ClickedInterviews from "./ClickedInterviews";
import ContentSecond2 from './ContentSecond2';
import HowCareerProfile from './HowCareerProfile';
import { Lock, Sparkles, TrendingUp, ShieldCheck, Cpu, Layers, Target, Award, ArrowRight, Check, X, Zap, LockIcon, CheckCircle2, Circle, MessageSquare, AlertCircle, RefreshCw, ChevronDown } from 'lucide-react';
import axios from 'axios';
import BASE_URL from '@/Pages/auth/baseURL';

const IntelligenceCard = ({ title, data, icon, displayUnlocked }) => {
    const [isExpanded, setIsExpanded] = useState(false);

    if (!data) return null;

    if (!displayUnlocked || data.locked) {
        return (
            <div className="bg-[#0a0a0a] border border-[#212121] rounded-3xl p-6 flex flex-col justify-between opacity-70 relative overflow-hidden group h-full">
                <div className="absolute inset-0 bg-theme-bg-primary/40 z-10 flex flex-col items-center justify-center backdrop-blur-[2px]">
                    <Lock className="w-8 h-8 text-theme-text-disabled mb-2" />
                    <span className="text-sm font-bold text-theme-text-muted text-center px-4">{data.lockMessage || "Locked until 90% completeness"}</span>
                </div>
                <div>
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-theme-bg-primary border border-[#212121] flex items-center justify-center text-theme-text-primary shrink-0">
                            {icon}
                        </div>
                        <h4 className="text-lg font-bold text-theme-text-secondary">{title}</h4>
                    </div>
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
        <div 
            onClick={() => setIsExpanded(!isExpanded)}
            className="bg-[#0a0a0a] border border-[#212121] hover:border-theme-border-subtle hover:bg-[#121212] rounded-3xl p-6 transition-all duration-300 flex flex-col cursor-pointer group"
        >
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-theme-bg-primary border border-[#212121] flex items-center justify-center text-theme-text-primary shrink-0">
                        {icon}
                    </div>
                    <div>
                        <h4 className="text-lg font-extrabold text-theme-text-primary">{title}</h4>
                        <span className={`text-sm font-bold ${scoreColor}`}>{score} — {scoreLabel}</span>
                    </div>
                </div>
                <ChevronDown className={`w-5 h-5 text-theme-text-disabled transition-transform duration-300 ${isExpanded ? "rotate-180" : ""}`} />
            </div>

            <motion.div
                initial={false}
                animate={{ height: isExpanded ? "auto" : "60px", opacity: isExpanded ? 1 : 0.6 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="relative overflow-hidden mt-4"
            >
                <div className="flex flex-col gap-4 pb-2">
                    <div>
                        <span className="text-xs font-bold text-theme-text-disabled uppercase tracking-wider block mb-1">Why this matters</span>
                        <p className="text-sm text-theme-text-secondary">{explanation?.whyThisMatters || "Evaluates critical aspects of your profile against industry standards."}</p>
                    </div>

                    <div className="flex flex-col gap-2">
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
                        <div className="pt-4 border-t border-[#212121]">
                            <span className="text-xs font-bold text-theme-text-disabled uppercase tracking-wider block mb-1">Recommended Next Step</span>
                            <p className="text-sm text-theme-text-secondary flex items-start gap-2">
                                <TrendingUp className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
                                {explanation.recommendations[0]}
                            </p>
                        </div>
                    )}
                </div>

                {!isExpanded && (
                    <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-[#0a0a0a] group-hover:from-[#121212] to-transparent pointer-events-none transition-colors duration-300" />
                )}
            </motion.div>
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

    let lockMessage = "Locked until 90% completeness";
    if (!hasGeneratedData) {
        lockMessage = `Needs 90% completeness`;
    } else if (!displayUnlocked) {
        lockMessage = `Locked until 90% completeness`;
    }

    const lockedData = { locked: true, lockMessage };

    return (
        <div className="mt-4">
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

                {generationAllowed && (
                    <button
                        onClick={handleGenerate}
                        disabled={generating}
                        className="bg-white hover:bg-zinc-200 text-black font-bold px-6 py-3 rounded-2xl flex items-center gap-2 transition-all disabled:opacity-50"
                    >
                        {generating ? (
                            <RefreshCw className="w-5 h-5 animate-spin" />
                        ) : (
                            hasGeneratedData ? <RefreshCw className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />
                        )}
                        {generating ? "Generating..." : (hasGeneratedData ? "Regenerate Analysis" : "Generate Analysis")}
                    </button>
                )}
            </div>

            {error && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl flex items-center gap-2 mb-6">
                    <AlertCircle className="w-5 h-5" /> {error}
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-8 items-start">
                <IntelligenceCard title="Profile Strength" data={intelligence?.profileStrength || lockedData} icon={<ShieldCheck />} displayUnlocked={displayUnlocked} />
                <IntelligenceCard title="Technical Readiness" data={intelligence?.technicalReadiness || lockedData} icon={<Cpu />} displayUnlocked={displayUnlocked} />
                <IntelligenceCard title="Project Evidence" data={intelligence?.projectEvidence || lockedData} icon={<Target />} displayUnlocked={displayUnlocked} />
                <IntelligenceCard title="Job Alignment" data={intelligence?.jobAlignment || lockedData} icon={<TrendingUp />} displayUnlocked={displayUnlocked} />
                <IntelligenceCard title="Interview Readiness" data={intelligence?.interviewReadiness || lockedData} icon={<Sparkles />} displayUnlocked={displayUnlocked} />
                <IntelligenceCard title="Communication" data={intelligence?.communication || lockedData} icon={<MessageSquare />} displayUnlocked={displayUnlocked} />
            </div>
        </div>
    );
};

const Card = ({ item, index }) => {
    const navigate = useNavigate();

    return (
        <div
            onClick={() => item.path && navigate(item.path)}
            className="group relative bg-[#0a0a0a] border border-[#212121] hover:border-theme-border-subtle hover:bg-[#121212] rounded-3xl p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 hover:shadow-2xl cursor-pointer h-full min-h-[240px]"
        >
            <div>
                <div className="flex items-center justify-between gap-4 mb-6">
                    <div className="w-13 h-13 rounded-2xl bg-theme-bg-primary border border-[#212121] p-3 flex items-center justify-center text-theme-text-primary group-hover:bg-white group-hover:text-black transition-all duration-300 shadow-md">
                        {item.icon}
                    </div>
                    <span className="text-xs font-black px-3 py-1 rounded-full bg-[#212121] text-theme-text-secondary group-hover:bg-white group-hover:text-black transition-all duration-300">
                        STEP 0{index + 1}
                    </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-theme-text-primary mb-2 tracking-tight group-hover:text-zinc-100 transition-colors">
                    {item.Heading}
                </h3>
                <p className="text-sm text-theme-text-muted font-normal leading-relaxed">
                    {item.subHeading}
                </p>
            </div>

            <div className="mt-6 pt-4 border-t border-[#212121] flex items-center justify-between text-xs font-bold text-theme-text-disabled group-hover:text-theme-text-primary transition-colors uppercase tracking-wider">
                <span>Configure Feature</span>
                <span className="w-8 h-8 rounded-full bg-theme-bg-primary border border-[#212121] flex items-center justify-center text-theme-text-primary group-hover:bg-white group-hover:text-black transition-all duration-300">
                    &rarr;
                </span>
            </div>
        </div>
    );
};

const Landing = () => {
    const navigate = useNavigate();
    const user = useSelector(store => store?.user?.user?.DATA || {});
    const [clicked, setClicked] = useState(false);
    const [clicked2, setClicked2] = useState(false);
    const [showIncompleteModal, setShowIncompleteModal] = useState(false);
    const resData = useSelector((state) => state.res);

    const profileCompletenessItems = [
        { name: "Professional Identity", completed: !!(resData?.header?.fname && resData?.header?.email) },
        { name: "Skills", completed: resData?.skills?.length > 0 },
        { name: "Projects", completed: resData?.projects?.length > 0 },
        { name: "GitHub", completed: !!resData?.header?.github },
        { name: "Target Role", completed: !!resData?.header?.summaryTitle },
        { name: "Portfolio", completed: !!resData?.header?.portfolio },
        { name: "Education", completed: resData?.education?.length > 0 },
        { name: "Languages", completed: resData?.languages?.length > 0 },
        { name: "Achievements", completed: resData?.achievements?.length > 0 },
        { name: "Certifications", completed: resData?.certifications?.length > 0 }
    ];

    const completedCount = profileCompletenessItems.filter(item => item.completed).length;
    const completenessPercentage = profileCompletenessItems.length > 0 ? Math.round((completedCount / profileCompletenessItems.length) * 100) : 0;
    const cardsData = [
        {
            Heading: "Create Career Profile",
            subHeading: "Build a comprehensive career profile with granular breakdowns of your technical proficiencies, open-source commits, and verified experiences.",
            path: "/app/build-resume",
            icon: (
                <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24">
                    <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}>
                        <path d="M12 9c1.66 0 3 1.34 3 3c0 1.66 -1.34 3 -3 3c-1.66 0 -3 -1.34 -3 -3c0 -1.66 1.34 -3 3 -3Z" />
                        <path d="M12 5.5c3.59 0 6.5 2.91 6.5 6.5c0 3.59 -2.91 6.5 -6.5 6.5c-3.59 0 -6.5 -2.91 -6.5 -6.5c0 -3.59 2.91 -6.5 6.5 -6.5Z" />
                    </g>
                </svg>
            )
        },
        {
            Heading: "Analyse Your Profile",
            subHeading: "Subject your resume to our deep AI ATS parsing engine to detect missing technical keywords, structural gaps, and readability metrics.",
            path: "/app/build-resume",
            icon: (
                <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24">
                    <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}>
                        <path d="M17 9v9c0 1.66 -1.34 3 -3 3h-6c-1.66 0 -3 -1.34 -3 -3v-9Z" />
                        <path d="M17 9h3c0.55 0 1 0.45 1 1v3c0 0.55 -0.45 1 -1 1h-3" />
                    </g>
                </svg>
            )
        },
        {
            Heading: "ATS Certified Templates",
            subHeading: "Select from over 30 engineered layouts vetted by senior engineering recruiters and technical hiring committees at tier-1 firms.",
            path: "/app/resume-templates",
            icon: (
                <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 20 20">
                    <path fill="currentColor" d="M3 4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zm0 6a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zm11-1a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-6a1 1 0 0 0-1-1z"></path>
                </svg>
            )
        },
        {
            Heading: "Export & Showcasing",
            subHeading: "Download pixel-perfect vector PDFs or share dynamic verified links with prospective teams and technical recruiters instantly.",
            path: "/app/build-resume/preview-content",
            icon: (
                <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M12 1.25a.75.75 0 0 0-.75.75v10.973l-1.68-1.961a.75.75 0 1 0-1.14.976l3 3.5a.75.75 0 0 0 1.14 0l3-3.5a.75.75 0 1 0-1.14-.976l-1.68 1.96V2a.75.75 0 0 0-.75-.75" clipRule="evenodd"></path>
                    <path fill="currentColor" d="M22 16v-1c0-2.828 0-4.242-.879-5.12C20.242 9 18.828 9 16 9H8c-2.829 0-4.243 0-5.122.88C2 10.757 2 12.17 2 14.997V16c0 2.829 0 4.243.879 5.122C3.757 22 5.172 22 8 22h8c2.828 0 4.243 0 5.121-.878C22 20.242 22 18.829 22 16" opacity={0.3}></path>
                </svg>
            )
        }
    ];

    const defenseQuestions = [
        "You mentioned increasing application performance by 30%. What specific metrics did you monitor, and how did you isolate the bottleneck?",
        "Walk me through the system architecture of your DevConnect project. What trade-offs occurred during state synchronization?",
        "Why did you opt for relational schema design in PostgreSQL over document structures in MongoDB for this specific workflow?",
        "Explain how data flows from your React frontend through your authentication middleware down to your database query execution.",
        "If your application experienced a sudden 100x concurrency surge in API traffic, which tier would buckle first and how would you redesign it?",
        "Describe the most intricate race condition or memory leak you encountered. What debugging instrumentations did you deploy to resolve it?",
        "You specified utilizing JWTs for session authorization. How are you handling token invalidation and XSS/CSRF threat vectors?",
        "If I review your most complex GitHub repository right now, which custom hook or utility algorithm best demonstrates your mastery?",
        "Tell me about a technical decision where your initial architecture proved unviable. How did you execute the refactor under deadline?"
    ];

    const [activeQ, setActiveQ] = useState(0);
    useEffect(() => {
        const timer = setInterval(() => setActiveQ(q => (q + 1) % defenseQuestions.length), 3800);
        return () => clearInterval(timer);
    }, [defenseQuestions.length]);

    const CTAcreateResume = ({ type, resData }) => {

        let points = 0;

        if (resData?.summaryBody) points++;
        if (resData?.skills?.length) points++;
        if (resData?.projects?.length) points++;
        if (resData?.education?.length) points++;
        if (resData?.experience?.length) points++;
        if (resData?.achievements?.length) points++;
        if (resData?.certifications?.length) points++;
        if (resData?.header?.summaryTitle) points++;
        if (resData?.header?.location) points++;
        if (resData?.header?.github || resData?.header?.linkedin) points++;

        const isIncomplete = points < 4;

        const handleAction = (actionFn) => {
            if (isIncomplete) {
                setShowIncompleteModal(true);
            } else {
                actionFn();
            }
        };

        return (
            <div className='flex flex-col sm:flex-row gap-4 justify-center items-center mt-10 w-full mb-10 mx-auto'>
                {/* Important primary action button -> Pure White with Black text */}
                <button
                    onClick={() => handleAction(() => {
                        if (type === "career") {
                            navigate('/app/career/resume-studio');
                        } else {
                            setClicked2(prev => !prev);
                        }
                    })}
                    className='h-[54px] text-base font-bold transition-all duration-200 bg-white hover:bg-zinc-200 text-black rounded-3xl px-8 flex justify-center items-center gap-2 shadow-lg w-full sm:flex-1'
                >
                    <Sparkles className='w-5 h-5 fill-black/10' />
                    <span>{type === "career" ? "Resume Studio" : "Apply for Mock Interviews"}</span>
                </button>

                {/* Secondary buttons -> #0a0a0a dark card styling with #212121 borders */}
                <button
                    onClick={() => {
                        if (type === 'career') {
                            navigate('/app/build-resume');
                        } else {
                            handleAction(() => navigate('/app/interview-arena'));
                        }
                    }}
                    className='h-[54px] text-base font-bold transition-all duration-200 bg-[#0a0a0a] hover:bg-theme-bg-elevated border border-[#212121] hover:border-theme-border-subtle text-theme-text-secondary hover:text-theme-text-primary rounded-3xl px-8 flex justify-center items-center gap-2 shadow-md w-full sm:flex-1'
                >
                    <span>{type === 'career' ? "Edit Career Profile" : "Past Analyses & Records"}</span>
                </button>
            </div>
        );
    };

    return (
        <div className="w-full bg-theme-bg-primary min-h-screen text-theme-text-primary font-poppins px-4 py-8 md:px-8 lg:px-12 selection:bg-white selection:text-black">
            {/* Main Arena Content */}
            <div className="max-w-7xl mx-auto flex flex-col gap-16">

                {/* Section: Build Resume with SHASTRA */}
                <div className="flex flex-col gap-8">


                    <CareerIntelligenceModule />

                    <div className="mt-8 border-t border-theme-border-subtle pt-16">


                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                            <div>
                                <span className="text-xs font-bold uppercase tracking-widest text-theme-text-disabled block">Interactive Preview</span>
                                <h3 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-theme-text-primary">Your Live Career Profile</h3>
                            </div>

                            <div className="flex items-center gap-3">
                                {/* Profile Completeness Dropdown */}
                                <div className="relative group z-50">
                                    <button className="bg-[#121212] border border-[#212121] hover:border-theme-border-subtle text-theme-text-primary text-sm font-bold px-4 py-2.5 rounded-2xl transition-all shadow-md flex items-center gap-2 cursor-default">
                                        {completenessPercentage === 100 ? (
                                            <CheckCircle2 className="w-4 h-4 text-green-500" />
                                        ) : (
                                            <div className="w-4 h-4 rounded-full border-[2px] border-theme-border-subtle flex items-center justify-center relative overflow-hidden">
                                                <div className="absolute top-0 left-0 bottom-0 bg-green-500" style={{ width: `${completenessPercentage}%` }}></div>
                                            </div>
                                        )}
                                        <span>Profile Completeness: {completenessPercentage}%</span>
                                    </button>

                                    {/* Dropdown Menu */}
                                    <div className="absolute right-0 top-full mt-2 w-64 bg-[#121212] border border-[#212121] rounded-2xl shadow-2xl p-4 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                                        <div className="flex justify-between items-center border-b border-[#212121] pb-3 mb-3">
                                            <span className="text-sm font-bold text-theme-text-primary">Completeness</span>
                                            <span className="text-sm font-black text-green-500">{completenessPercentage}%</span>
                                        </div>
                                        <div className="flex flex-col gap-3">
                                            {profileCompletenessItems.map((item, idx) => (
                                                <div key={idx} className="flex items-center gap-3">
                                                    {item.completed ? (
                                                        <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
                                                    ) : (
                                                        <Circle className="w-4 h-4 text-zinc-600 shrink-0" />
                                                    )}
                                                    <span className={`text-sm font-medium ${item.completed ? 'text-zinc-200' : 'text-theme-text-disabled'}`}>
                                                        {item.name}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={() => navigate('/app/build-resume/preview-content')}
                                    className="bg-[#0a0a0a] hover:bg-theme-bg-elevated border border-[#212121] hover:border-theme-border-subtle text-theme-text-primary text-sm font-bold px-5 py-2.5 rounded-2xl transition-all shadow-md flex items-center gap-2"
                                >
                                    <span>Fullscreen Mode</span>
                                    <ArrowRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                        <CTAcreateResume type={"career"} resData={resData} />
                        <div className="rounded-3xl overflow-hidden bg-[#0a0a0a] border border-[#212121] p-2 shadow-2xl">
                            <ShortPreview />
                        </div>
                    </div>


                </div>





            </div>

            {/* Modals & Popups */}
            {clicked2 && <ClickedInterviews clicked2={clicked2} setClicked2={setClicked2} />}

            <AnimatePresence>
                {showIncompleteModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-theme-bg-primary/60 backdrop-blur-sm p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-[#121212] border border-[#212121] rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative"
                        >
                            <button
                                onClick={() => setShowIncompleteModal(false)}
                                className="absolute top-4 right-4 text-theme-text-muted hover:text-theme-text-primary bg-[#212121] hover:bg-zinc-700 p-1.5 rounded-full transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>

                            <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mb-6 border border-red-500/20">
                                <Sparkles className="w-6 h-6 text-red-500" />
                            </div>

                            <h3 className="text-2xl font-bold text-theme-text-primary mb-3">Profile Incomplete</h3>
                            <p className="text-theme-text-muted text-sm mb-8 leading-relaxed">
                                Your career profile points are low. To access advanced features like mock interviews and resume analysis, please complete your profile first.
                            </p>

                            <div className="flex gap-3">
                                <button
                                    onClick={() => setShowIncompleteModal(false)}
                                    className="flex-1 py-3 px-4 rounded-xl font-bold text-sm bg-[#0a0a0a] border border-[#212121] text-theme-text-secondary hover:text-theme-text-primary hover:bg-theme-bg-elevated transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => {
                                        setShowIncompleteModal(false);
                                        navigate('/app/build-resume');
                                    }}
                                    className="flex-1 py-3 px-4 rounded-xl font-bold text-sm bg-white text-black hover:bg-zinc-200 transition-colors flex items-center justify-center gap-2"
                                >
                                    Complete Profile
                                    <ArrowRight className="w-4 h-4" />
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Landing;