import React from 'react';
import { useNavigate } from 'react-router-dom';
import { portfolioMetrics, mockProjects } from './mockData';
import { 
    FolderKanban, 
    Github, 
    Plus, 
    ArrowRight, 
    ChevronRight,
    Activity,
    BookOpen,
    Cpu,
    Briefcase,
    Target
} from 'lucide-react';

const ScoreRing = ({ score, size = 120, strokeWidth = 8 }) => {
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const offset = circumference - (score / 100) * circumference;
    
    // Determine color based on score
    const getColor = (s) => {
        if (s >= 80) return 'text-green-500';
        if (s >= 60) return 'text-orange-500';
        return 'text-red-500';
    };

    return (
        <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
            <svg className="transform -rotate-90 w-full h-full">
                <circle
                    className="text-[#2a2a2a] stroke-current"
                    strokeWidth={strokeWidth}
                    fill="transparent"
                    r={radius}
                    cx={size / 2}
                    cy={size / 2}
                />
                <circle
                    className={`${getColor(score)} stroke-current transition-all duration-1000 ease-in-out`}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    fill="transparent"
                    r={radius}
                    cx={size / 2}
                    cy={size / 2}
                    style={{ strokeDasharray: circumference, strokeDashoffset: offset }}
                />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-theme-text-primary">{score}</span>
                <span className="text-xs text-theme-text-disabled">/ 100</span>
            </div>
        </div>
    );
};

const MetricRow = ({ label, score, icon: Icon }) => (
    <div className="flex items-center justify-between py-2 border-b border-[#1a1a1a] last:border-0">
        <div className="flex items-center gap-3">
            {Icon && <Icon size={16} className="text-theme-text-disabled" />}
            <span className="text-sm font-medium text-theme-text-secondary">{label}</span>
        </div>
        <span className="text-sm font-bold text-theme-text-primary">{score}</span>
    </div>
);

const ProjectIntelligenceDashboard = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-neutral-100 font-sans p-6 sm:p-8 lg:p-12">
            <div className="max-w-6xl mx-auto space-y-12">
                
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-[#1a1a1a] pb-8">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-orange-500/10 rounded-lg border border-orange-500/20">
                                <FolderKanban className="text-orange-500" size={24} />
                            </div>
                            <h1 className="text-3xl font-bold text-theme-text-primary tracking-tight">Project Intelligence</h1>
                        </div>
                        <p className="text-theme-text-muted max-w-xl text-sm leading-relaxed">
                            Your projects are one of the strongest forms of practical engineering evidence. 
                            Understand how they position you for your target roles.
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button className="flex items-center gap-2 px-4 py-2 bg-[#141414] hover:bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl text-sm font-medium transition-colors text-theme-text-secondary hover:text-theme-text-primary">
                            <Github size={16} />
                            Connect GitHub
                        </button>
                        <button className="flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 rounded-xl text-sm font-medium text-theme-text-primary transition-colors border border-orange-400">
                            <Plus size={16} />
                            Add Project
                        </button>
                    </div>
                </div>

                {/* Portfolio Intelligence Overview */}
                <section>
                    <h2 className="text-xs font-bold uppercase tracking-widest text-theme-text-disabled mb-6">Portfolio Overview</h2>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        
                        {/* Overall Score Card */}
                        <div className="bg-[#121212] border border-[#1a1a1a] rounded-2xl p-6 lg:p-8 flex flex-col items-center justify-center text-center">
                            <h3 className="text-sm font-semibold text-theme-text-muted mb-6">Portfolio Intelligence</h3>
                            <ScoreRing score={portfolioMetrics.overallScore} size={140} />
                            <p className="mt-6 text-xs text-theme-text-disabled max-w-xs">
                                Based on the aggregate engineering evidence across all analyzed projects in your portfolio.
                            </p>
                        </div>

                        {/* Breakdown Metrics */}
                        <div className="lg:col-span-2 bg-[#121212] border border-[#1a1a1a] rounded-2xl p-6 lg:p-8">
                            <h3 className="text-sm font-semibold text-theme-text-muted mb-6">Evidence Breakdown</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-2">
                                <MetricRow label="Engineering Evidence" score={portfolioMetrics.dimensions.engineeringEvidence} icon={Cpu} />
                                <MetricRow label="Architecture" score={portfolioMetrics.dimensions.architecture} icon={Activity} />
                                <MetricRow label="Technical Depth" score={portfolioMetrics.dimensions.technicalDepth} icon={Target} />
                                <MetricRow label="Documentation" score={portfolioMetrics.dimensions.documentation} icon={BookOpen} />
                                <MetricRow label="Career Relevance" score={portfolioMetrics.dimensions.careerRelevance} icon={Briefcase} />
                                <MetricRow label="Interview Readiness" score={portfolioMetrics.dimensions.interviewReadiness} icon={FolderKanban} />
                            </div>

                            {/* Top Recommendations */}
                            <div className="mt-8 pt-6 border-t border-[#1a1a1a]">
                                <h4 className="text-xs font-semibold text-orange-500 uppercase tracking-wider mb-4">Top Portfolio Recommendations</h4>
                                <ul className="space-y-3">
                                    <li className="flex items-start gap-3 text-sm text-theme-text-secondary">
                                        <div className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-2 shrink-0" />
                                        <span>Improve API architecture documentation on <strong>CodeSarthi</strong> to boost architecture evidence.</span>
                                    </li>
                                    <li className="flex items-start gap-3 text-sm text-theme-text-secondary">
                                        <div className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-2 shrink-0" />
                                        <span>Add integration tests to <strong>Weather CLI</strong> to establish reliability engineering practices.</span>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Project Portfolio Grid */}
                <section>
                    <h2 className="text-xs font-bold uppercase tracking-widest text-theme-text-disabled mb-6">Project Portfolio</h2>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {mockProjects.map(project => (
                            <div key={project.id} className="bg-[#121212] border border-[#1a1a1a] hover:border-[#2a2a2a] transition-all rounded-2xl p-6 flex flex-col h-full group">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="text-lg font-bold text-theme-text-primary mb-1 group-hover:text-orange-400 transition-colors">{project.name}</h3>
                                        <p className="text-xs text-theme-text-disabled">{project.category}</p>
                                    </div>
                                    <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                                        project.status === 'Analyzed' || project.status === 'Strong Evidence' 
                                        ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                                        : project.status === 'Needs Improvement'
                                        ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20'
                                        : 'bg-theme-bg-overlay text-theme-text-muted border border-theme-border-subtle'
                                    }`}>
                                        {project.status}
                                    </span>
                                </div>
                                
                                <p className="text-sm text-theme-text-muted mb-6 line-clamp-2 min-h-[40px]">
                                    {project.description}
                                </p>

                                {/* Technologies */}
                                <div className="flex flex-wrap gap-2 mb-6">
                                    {project.technologies.slice(0, 4).map(tech => (
                                        <span key={tech} className="px-2.5 py-1 bg-[#1a1a1a] border border-[#2a2a2a] text-theme-text-secondary text-xs rounded-md">
                                            {tech}
                                        </span>
                                    ))}
                                    {project.technologies.length > 4 && (
                                        <span className="px-2.5 py-1 bg-[#1a1a1a] border border-[#2a2a2a] text-theme-text-disabled text-xs rounded-md">
                                            +{project.technologies.length - 4} more
                                        </span>
                                    )}
                                </div>

                                {/* Key Metrics */}
                                <div className="grid grid-cols-3 gap-4 mb-8">
                                    <div>
                                        <div className="text-xl font-bold text-theme-text-primary mb-1">{project.analysis.engineeringEvidence}</div>
                                        <div className="text-[10px] uppercase tracking-wider text-theme-text-disabled font-semibold">Eng Evidence</div>
                                    </div>
                                    <div>
                                        <div className="text-xl font-bold text-theme-text-primary mb-1">{project.analysis.careerRelevance}</div>
                                        <div className="text-[10px] uppercase tracking-wider text-theme-text-disabled font-semibold">Career Value</div>
                                    </div>
                                    <div>
                                        <div className="text-xl font-bold text-theme-text-primary mb-1">{project.analysis.interviewReadiness}</div>
                                        <div className="text-[10px] uppercase tracking-wider text-theme-text-disabled font-semibold">Int. Readiness</div>
                                    </div>
                                </div>

                                <div className="mt-auto pt-4 border-t border-[#1a1a1a] flex justify-end">
                                    <button 
                                        onClick={() => navigate(`/app/career/project-intelligence/${project.id}`)}
                                        className="flex items-center gap-2 text-sm font-semibold text-theme-text-secondary hover:text-theme-text-primary transition-colors group-hover:text-orange-400"
                                    >
                                        Analyze Project <ArrowRight size={16} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

            </div>
        </div>
    );
};

export default ProjectIntelligenceDashboard;
