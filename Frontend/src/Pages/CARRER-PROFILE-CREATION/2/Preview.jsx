import React from 'react'
import Temp1 from '../3/Temp1';
import { calculateResumeScores } from '@/utils/resumeScoring';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell } from 'recharts';
import { Lightbulb, Rocket, AlertTriangle, Target, Search, TrendingUp, Sparkles, CheckCircle2, Info } from 'lucide-react';

const ProgressBar = ({ label, value, color = "bg-emerald-500", track = "bg-slate-800" }) => {
    const hexColor = color.includes('emerald') ? '#10B981' : color.includes('blue') ? '#3B82F6' : color.includes('purple') ? '#8B5CF6' : color.includes('amber') ? '#F59E0B' : '#64748B';
    return (
        <div className="flex flex-col gap-1 mb-4">
            <div className="flex items-center justify-between text-xs font-semibold mb-1">
                <span className="text-slate-300">{label}</span>
                <span className="text-slate-400">{value}</span>
            </div>
            <div className="h-3 w-full rounded-full overflow-hidden">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={[{ name: label, value: value }]} layout="vertical" margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                        <XAxis type="number" domain={[0, 100]} hide />
                        <YAxis type="category" dataKey="name" hide />
                        <Bar dataKey="value" radius={[4, 4, 4, 4]} background={{ fill: '#1e293b', radius: 4 }}>
                            <Cell fill={hexColor} />
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

const RadialProgress = ({ score, label, sublabel }) => {
    const strokeWidth = 8;
    const radius = 36;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (score / 100) * circumference;
    const color = score >= 80 ? "#10B981" : score >= 50 ? "#F59E0B" : "#EF4444";

    return (
        <div className="flex items-center gap-6 p-5 bg-base-300/50 rounded-2xl border border-slate-700/50">
            <div className="relative flex items-center justify-center">
                <svg width="90" height="90" className="-rotate-90">
                    <circle cx="45" cy="45" r={radius} stroke="#1e293b" strokeWidth={strokeWidth} fill="transparent" />
                    <circle 
                        cx="45" cy="45" r={radius} 
                        stroke={color} 
                        strokeWidth={strokeWidth} 
                        strokeDasharray={circumference} 
                        strokeDashoffset={strokeDashoffset} 
                        strokeLinecap="round" 
                        fill="transparent" 
                        className="transition-all duration-1000 ease-out"
                    />
                </svg>
                <div className="absolute flex flex-col items-center justify-center">
                    <span className="text-2xl font-black" style={{ color }}>{score}</span>
                </div>
            </div>
            <div>
                <h3 className="text-lg font-bold text-slate-100">{label}</h3>
                {sublabel && <p className="text-xs font-medium text-slate-400 mt-0.5">{sublabel}</p>}
            </div>
        </div>
    );
};

const EmptyState = ({ title, body }) => (
    <div className="flex flex-col items-center justify-center p-6 text-center border border-dashed border-slate-700 rounded-2xl bg-base-300/30">
        <h3 className="text-sm font-bold text-slate-300 mb-2">{title}</h3>
        <p className="text-xs text-slate-500">{body}</p>
    </div>
);

const DiagnosticCard = ({ title, children }) => (
    <div className="bg-base-300/80 backdrop-blur-xl rounded-2xl border border-slate-700/60 p-5 shadow-2xl mb-5">
        <h3 className="text-sm font-extrabold text-slate-200 mb-5 uppercase tracking-wider">{title}</h3>
        {children}
    </div>
);

const ActionableInsight = ({ title, type = 'warning', children }) => (
    <div className={`p-4 rounded-xl border mb-3 flex gap-3
        ${type === 'warning' ? 'bg-amber-500/10 border-amber-500/20 text-amber-200/80' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-200/80'}`}>
        <div className="mt-0.5 shrink-0">
            {type === 'warning' ? <AlertTriangle size={16} /> : <CheckCircle2 size={16} />}
        </div>
        <div>
            <h4 className="text-xs font-bold mb-1 text-slate-200">{title}</h4>
            <div className="text-[11px] leading-relaxed">
                {children}
            </div>
        </div>
    </div>
);

const Preview = ({ resumeData, activeTab, setActiveTab, sectionType = 'overall', tips = [] }) => {
    // Normalize: other section pages (Experience, Education, etc.) keep header nested
    // as resumeData.header = { fname, lname, ... }. Temp1 needs them flat at the top level.
    // StartHeader already spreads them flat, so this is a safe no-op for that page.
    const normalizedResumeData = {
        ...resumeData,
        ...(resumeData?.header || {}),
    };

    const scores = calculateResumeScores(normalizedResumeData);
    const { components, overall } = scores;
    const currentScore = components[sectionType]?.score || 0;

    // ─── tip item ─────────────────────────────────────────────────────────────────
    const TipItem = ({ emoji, title, body }) => {
        const renderIcon = () => {
            if (emoji === '🚀') return <Rocket size={20} className="text-blue-400" />;
            if (emoji === '⚠️') return <AlertTriangle size={20} className="text-amber-400" />;
            if (emoji === '🎯') return <Target size={20} className="text-emerald-400" />;
            if (emoji === '🔍') return <Search size={20} className="text-purple-400" />;
            if (emoji === '📈') return <TrendingUp size={20} className="text-emerald-500" />;
            if (emoji === '✨') return <Sparkles size={20} className="text-amber-300" />;
            if (emoji === '✓') return <CheckCircle2 size={20} className="text-emerald-500" />;
            return <Lightbulb size={20} className="text-yellow-400" />;
        };

        return (
            <div className="flex gap-4 p-5 bg-base-300/60 backdrop-blur-md rounded-2xl mb-4 border border-slate-700/60 shadow-lg hover:shadow-secondary/10 hover:-translate-y-1 hover:border-secondary/40 transition-all duration-300 cursor-default group">
                <div className="w-11 h-11 rounded-xl bg-slate-800 flex items-center justify-center flex-shrink-0 text-xl shadow-inner border border-slate-700 group-hover:bg-secondary/20 group-hover:border-secondary/40 transition-colors">
                    {renderIcon()}
                </div>
                <p className="text-[13px] text-slate-400 leading-relaxed">
                    <span className="text-slate-200 font-bold block mb-1 text-[14px]">{title}</span>
                    {body}
                </p>
            </div>
        );
    };

    return (
        <div className="flex flex-col bg-base-200 h-full">
            {/* tabs */}
            <div className="flex border-b border-slate-700/60 bg-base-300/30">
                {["preview", "tips", "score"].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`flex-1 py-4 text-base font-bold capitalize transition-all duration-300 relative
            ${activeTab === tab ? "text-secondary-content" : "text-slate-500 hover:text-slate-300"}`}
                    >
                        {tab}
                        {activeTab === tab && (
                            <span className="absolute bottom-0 left-0 w-full h-[3px] bg-secondary-content rounded-t-full shadow-[0_-2px_10px_rgba(255,255,255,0.3)]"></span>
                        )}
                    </button>
                ))}
            </div>

            {/* ── tab content (scrolls within fixed height) ── */}
            <div className="flex-1 min-h-0 overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none]">

            {/* ── PREVIEW tab ── */}
            {activeTab === "preview" && (
                <div className="bg-white shadow-2xl py-1">
                    <div style={{ width: "100%", background: "oklch(95% 0.038 75.164)" }}>
                        <Temp1 data={normalizedResumeData} />
                    </div>
                </div>
            )}

            {/* ── TIPS tab ── */}
            {activeTab === "tips" && (
                <div className="p-5 sm:p-6 overflow-y-auto">
                    {tips.map((tip, idx) => (
                        <TipItem key={idx} emoji={tip.emoji} title={tip.title} body={tip.body} />
                    ))}
                    {tips.length === 0 && (
                        <div className="flex flex-col items-center justify-center mt-10 text-slate-500">
                            <Info size={32} className="mb-3 text-slate-600" />
                            <p className="text-sm font-medium">No tips available for this section.</p>
                        </div>
                    )}
                </div>
            )}

            {/* ── SCORE tab ── */}
            {activeTab === "score" && (
                <div className="p-4 sm:p-6 overflow-y-auto bg-[#0a0a0a] h-full text-slate-200">
                    
                    {/* OVERALL (Only visible if requested or final page) */}
                    {sectionType === 'overall' && (
                        <>
                            <RadialProgress score={overall.score} label="Profile Quality" sublabel={overall.label} />
                            <div className="mt-6 mb-8">
                                <ProgressBar label="Completeness" value={overall.dimensions.completeness} color="bg-blue-500" />
                                <ProgressBar label="Evidence" value={overall.dimensions.evidence} color="bg-purple-500" />
                                <ProgressBar label="Technical Depth" value={overall.dimensions.technicalDepth} color="bg-emerald-500" />
                            </div>
                        </>
                    )}

                    {/* HEADER */}
                    {sectionType === 'header' && (
                        <DiagnosticCard title="Profile Completeness">
                            <RadialProgress score={components.header.score} label={`${components.header.score >= 100 ? 0 : components.header.missing.length} Missing Fields`} />
                            {components.header.missing.length > 0 ? (
                                <div className="mt-5">
                                    <ActionableInsight title="Missing Critical Information" type="warning">
                                        Explicitly identifying missing fields: 
                                        <strong className="text-amber-400 capitalize block mt-1">{components.header.missing.join(", ")}</strong>
                                    </ActionableInsight>
                                </div>
                            ) : (
                                <div className="mt-5">
                                    <ActionableInsight title="Perfect Header" type="success">
                                        You have provided all the core contact and professional identity information.
                                    </ActionableInsight>
                                </div>
                            )}
                        </DiagnosticCard>
                    )}

                    {/* EXPERIENCE */}
                    {sectionType === 'experience' && (
                        <>
                            {components.experience.count === 0 ? (
                                <EmptyState title="No professional experience added yet." body="Add internships, freelance work, open-source contributions, or relevant practical experience." />
                            ) : (
                                <>
                                    <DiagnosticCard title="Experience Quality">
                                        <ProgressBar label="Impact & Metrics" value={components.experience.dimensions.impact} color="bg-blue-500" />
                                        <ProgressBar label="Technical Depth" value={components.experience.dimensions.technicalDepth} color="bg-emerald-500" />
                                        <ProgressBar label="Completeness" value={components.experience.dimensions.completeness} color="bg-purple-500" />
                                        <ProgressBar label="Specificity" value={components.experience.dimensions.specificity} color="bg-amber-500" />
                                    </DiagnosticCard>

                                    <DiagnosticCard title="Experience Evidence">
                                        <div className="text-xs text-slate-400 mb-4">Are you proving your impact, or just describing your duties?</div>
                                        <div className="flex h-3 rounded-full overflow-hidden mb-4">
                                            <div className="bg-emerald-500" style={{ width: `${components.experience.dimensions.impact}%` }}></div>
                                            <div className="bg-slate-700" style={{ width: `${100 - components.experience.dimensions.impact}%` }}></div>
                                        </div>
                                        
                                        {components.experience.dimensions.impact < 50 && (
                                            <ActionableInsight title="Improve Evidence" type="warning">
                                                Add measurable outcomes such as <span className="text-amber-400">performance improvement, users served, or revenue impact</span> to your bullet points.
                                            </ActionableInsight>
                                        )}
                                    </DiagnosticCard>
                                </>
                            )}
                        </>
                    )}

                    {/* EDUCATION */}
                    {sectionType === 'education' && (
                        <>
                            {components.education.count === 0 ? (
                                <EmptyState title="No education added" body="Add degrees, bootcamps, or high school details." />
                            ) : (
                                <DiagnosticCard title="Education Profile">
                                    <ProgressBar label="Information Completeness" value={components.education.dimensions.completeness} color="bg-blue-500" />
                                    <ProgressBar label="Career Relevance" value={components.education.dimensions.relevance} color="bg-purple-500" />
                                    {components.education.dimensions.relevance < 50 && (
                                        <div className="mt-4">
                                            <ActionableInsight title="Increase Relevance" type="warning">
                                                Your degree isn't heavily tech-focused. Make sure to highlight specific relevant coursework or academic projects.
                                            </ActionableInsight>
                                        </div>
                                    )}
                                </DiagnosticCard>
                            )}
                        </>
                    )}

                    {/* SKILLS */}
                    {sectionType === 'skills' && (
                        <>
                            {components.skills.count === 0 ? (
                                <EmptyState title="No skills added" body="List your top technical, soft, and industry skills." />
                            ) : (
                                <>
                                    <DiagnosticCard title="Skill Alignment">
                                        <ProgressBar label="Total Coverage" value={components.skills.dimensions.alignment} color="bg-blue-500" />
                                    </DiagnosticCard>
                                    <DiagnosticCard title="Skill Evidence">
                                        <ProgressBar label="Skills With Evidence" value={components.skills.dimensions.evidence} color="bg-emerald-500" />
                                        <div className="text-xs text-slate-400 mt-2 leading-relaxed">
                                            A skill is stronger when supported by Projects or Experience. Currently, <strong>{components.skills.dimensions.evidence}%</strong> of your skills are explicitly mentioned in your experience/project descriptions.
                                        </div>
                                        {components.skills.dimensions.evidence < 50 && (
                                            <div className="mt-4">
                                                <ActionableInsight title="Show, Don't Tell" type="warning">
                                                    Ensure your core skills are explicitly mentioned in your Experience bullet points or Project tech stacks.
                                                </ActionableInsight>
                                            </div>
                                        )}
                                    </DiagnosticCard>
                                </>
                            )}
                        </>
                    )}

                    {/* SUMMARY */}
                    {sectionType === 'summary' && (
                        <>
                            {components.summary.score === 0 ? (
                                <EmptyState title="No summary provided" body="A strong summary sets the tone for your resume." />
                            ) : (
                                <DiagnosticCard title="Summary Quality">
                                    <ProgressBar label="Clarity & Length" value={components.summary.dimensions.clarity} color="bg-blue-500" />
                                    <ProgressBar label="Specificity" value={components.summary.dimensions.specificity} color="bg-emerald-500" />
                                    <ProgressBar label="Role Alignment" value={components.summary.dimensions.alignment} color="bg-purple-500" />
                                    {components.summary.dimensions.alignment < 100 && (
                                        <div className="mt-4">
                                            <ActionableInsight title="Weak Positioning" type="warning">
                                                Your summary doesn't explicitly mention target roles like "Engineer" or "Developer". Avoid generic statements.
                                            </ActionableInsight>
                                        </div>
                                    )}
                                </DiagnosticCard>
                            )}
                        </>
                    )}

                    {/* PROJECTS */}
                    {sectionType === 'projects' && (
                        <>
                            {components.projects.count === 0 ? (
                                <EmptyState title="No projects added" body="Projects are vital for tech roles. Add 2-3 strong ones." />
                            ) : (
                                <>
                                    <DiagnosticCard title="Project Evidence Strength">
                                        <ProgressBar label="Technical Depth" value={components.projects.dimensions.technicalDepth} color="bg-emerald-500" />
                                        <ProgressBar label="Quantifiable Impact" value={components.projects.dimensions.impact} color="bg-blue-500" />
                                        <ProgressBar label="Evidence/Links" value={components.projects.dimensions.evidence} color="bg-purple-500" />
                                        {components.projects.dimensions.impact < 50 && (
                                            <div className="mt-4">
                                                <ActionableInsight title="Missing Metrics" type="warning">
                                                    Your projects are missing measurable results. Add metrics like performance improvements or scale.
                                                </ActionableInsight>
                                            </div>
                                        )}
                                    </DiagnosticCard>
                                </>
                            )}
                        </>
                    )}

                    {/* ADDITIONAL DETAILS */}
                    {sectionType === 'additionalDetails' && (
                        <DiagnosticCard title="Additional Profile Strength">
                            <ProgressBar label="Languages" value={components.additionalDetails.dimensions.languages} color="bg-blue-500" />
                            <ProgressBar label="Achievements" value={components.additionalDetails.dimensions.achievements} color="bg-amber-500" />
                            <ProgressBar label="Certifications" value={components.additionalDetails.dimensions.certifications} color="bg-emerald-500" />
                        </DiagnosticCard>
                    )}

                </div>
            )}
            </div>{/* end scroll wrapper */}
        </div>
    )
}

export default Preview
