import React from 'react';
import { Terminal, Code, Cpu, Layers, Box, Globe, Zap, Database, Activity, Sparkles } from 'lucide-react';

const DynamicBanner = ({ project }) => {
    // Generate a deterministic index based on project ID or title
    const seedString = project?._id || project?.title || 'default-seed';
    let hash = 0;
    for (let i = 0; i < seedString.length; i++) {
        hash = seedString.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % 10;

    const title = project?.title || 'Untitled Project';
    const description = project?.description || '';
    const creatorName = project?.createdBy?.firstName || 'Developer';
    
    // Get Avatar/Logo
    let Avatar = null;
    if (project?.team?.logo?.url) {
        Avatar = () => <img src={project.team.logo.url} alt="Team" className="w-12 h-12 rounded-lg object-cover" />;
    } else if (project?.createdBy?.photoUrl?.url && project.createdBy.photoUrl.url !== "https://geographyandyou.com/images/user-profile.png") {
        Avatar = () => <img src={project.createdBy.photoUrl.url} alt="Creator" className="w-12 h-12 rounded-full object-cover border-2 border-white/20" />;
    } else {
        Avatar = () => (
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-theme-text-primary font-bold text-xl shadow-lg border-2 border-white/20">
                {title.charAt(0).toUpperCase()}
            </div>
        );
    }

    const shortDesc = description.length > 80 ? description.substring(0, 80) + '...' : description;

    // The 10 banner designs
    const designs = [
        // 1. Vibrant Geometric (Inspired by Bannerbear/Colorful Tech)
        (
            <div className="w-full h-full bg-[#fce04b] flex items-center p-8 relative overflow-hidden text-black">
                <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-blue-500 rounded-full mix-blend-multiply opacity-50 blur-2xl" />
                <div className="absolute -right-10 -top-10 w-48 h-48 bg-pink-500 rounded-full mix-blend-multiply opacity-40 blur-2xl" />
                <div className="relative z-10 w-full flex justify-between items-center">
                    <div className="max-w-[70%]">
                        <h2 className="text-3xl md:text-4xl font-black leading-tight tracking-tight mb-2">{title}</h2>
                        {shortDesc && <p className="text-black/70 font-medium text-sm md:text-base leading-snug">{shortDesc}</p>}
                    </div>
                    <div className="flex flex-col items-center gap-2 shrink-0">
                        <Avatar />
                        <span className="text-[10px] font-bold tracking-widest uppercase text-black/50">{creatorName}</span>
                    </div>
                </div>
            </div>
        ),
        
        // 2. Deep Space Cyber (Dark, Glowing)
        (
            <div className="w-full h-full bg-[#09090b] flex items-center p-8 relative overflow-hidden text-theme-text-primary">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-900/40 via-[#09090b] to-[#09090b]" />
                <div className="absolute bottom-0 left-1/4 w-96 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent blur-[2px] opacity-70" />
                <div className="relative z-10 w-full flex gap-6 items-center">
                    <div className="shrink-0 bg-theme-border-primary/5 p-3 rounded-2xl border border-theme-border-primary/10 shadow-[0_0_15px_rgba(34,211,238,0.15)]">
                        <Cpu className="w-8 h-8 text-cyan-400" />
                    </div>
                    <div>
                        <h2 className="text-2xl md:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60 mb-1">{title}</h2>
                        {shortDesc && <p className="text-theme-text-muted text-sm">{shortDesc}</p>}
                    </div>
                </div>
            </div>
        ),

        // 3. Modern Glassmorphism
        (
            <div className="w-full h-full bg-slate-900 flex flex-col justify-center p-8 relative overflow-hidden text-theme-text-primary">
                <div className="absolute top-1/4 -left-12 w-40 h-40 bg-purple-600 rounded-full blur-[60px] opacity-60" />
                <div className="absolute bottom-1/4 -right-12 w-48 h-48 bg-emerald-500 rounded-full blur-[70px] opacity-40" />
                <div className="relative z-10 glass-panel bg-theme-border-primary/5 backdrop-blur-md border border-theme-border-primary/10 rounded-2xl p-6 w-full shadow-2xl flex justify-between items-center">
                    <div className="max-w-[70%]">
                        <h2 className="text-2xl font-bold text-theme-text-primary mb-1">{title}</h2>
                        {shortDesc && <p className="text-theme-text-primary/60 text-sm leading-relaxed">{shortDesc}</p>}
                    </div>
                    <Avatar />
                </div>
            </div>
        ),

        // 4. Bold Typographic (White background, stark)
        (
            <div className="w-full h-full bg-zinc-50 flex flex-col justify-between p-8 relative overflow-hidden text-zinc-900 border-b-8 border-orange-500">
                <div className="absolute top-0 right-8 w-px h-24 bg-zinc-200" />
                <div className="absolute top-0 right-16 w-px h-16 bg-zinc-200" />
                <div className="flex items-center gap-3 relative z-10">
                    <Avatar />
                    <span className="font-semibold text-xs tracking-wider uppercase text-theme-text-disabled">{creatorName}</span>
                </div>
                <div className="relative z-10">
                    <h2 className="text-3xl md:text-5xl font-black tracking-tighter text-zinc-900 mb-1">{title}</h2>
                    {shortDesc && <p className="text-zinc-600 text-sm font-medium">{shortDesc}</p>}
                </div>
            </div>
        ),

        // 5. Code Matrix (Monospace, techy)
        (
            <div className="w-full h-full bg-[#0D1117] flex items-center justify-center p-8 relative overflow-hidden text-green-400 font-mono">
                <div className="absolute inset-0 opacity-10 text-[8px] leading-tight break-all overflow-hidden select-none">
                    {Array(50).fill('01001000 01100101 01101100 01101100 01111001 ').join('')}
                </div>
                <div className="relative z-10 text-center flex flex-col items-center bg-[#0D1117]/80 p-6 rounded border border-green-500/30 w-full max-w-[90%] backdrop-blur-sm shadow-[0_0_20px_rgba(74,222,128,0.1)]">
                    <Terminal className="w-8 h-8 mb-3 opacity-80" />
                    <h2 className="text-2xl font-bold mb-2">&gt; {title}_</h2>
                    {shortDesc && <p className="text-green-400/60 text-xs max-w-sm mx-auto">{shortDesc}</p>}
                </div>
            </div>
        ),

        // 6. Soft Sunset Gradient
        (
            <div className="w-full h-full bg-gradient-to-br from-rose-400 via-fuchsia-500 to-indigo-500 flex items-end p-6 relative overflow-hidden text-theme-text-primary">
                <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-black/20 to-transparent" />
                <div className="relative z-10 w-full flex justify-between items-end">
                    <div className="flex-1 mr-6">
                        <div className="inline-block px-3 py-1 bg-white/20 backdrop-blur-md rounded-full mb-3 text-[10px] font-bold tracking-widest uppercase">
                            Project
                        </div>
                        <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-1 drop-shadow-md">{title}</h2>
                        {shortDesc && <p className="text-theme-text-primary/90 text-sm font-medium drop-shadow-sm">{shortDesc}</p>}
                    </div>
                    <div className="shrink-0 mb-1">
                        <Avatar />
                    </div>
                </div>
            </div>
        ),

        // 7. Blueprint Grid
        (
            <div className="w-full h-full bg-blue-600 flex items-center justify-center p-8 relative overflow-hidden text-theme-text-primary"
                 style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.2) 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
                <div className="relative z-10 bg-blue-700/80 backdrop-blur-sm border-2 border-white/40 p-6 w-full rounded shadow-xl flex items-start gap-4">
                    <div className="mt-1"><Layers className="w-6 h-6 text-blue-200" /></div>
                    <div>
                        <h2 className="text-2xl md:text-3xl font-bold tracking-wide uppercase text-blue-50 mb-2">{title}</h2>
                        {shortDesc && <p className="text-blue-200 text-sm font-medium font-mono">{shortDesc}</p>}
                    </div>
                </div>
            </div>
        ),

        // 8. Abstract Fluid (SVG-like shapes via border radius)
        (
            <div className="w-full h-full bg-emerald-950 flex flex-col justify-center p-8 relative overflow-hidden text-emerald-50">
                <div className="absolute -top-20 -right-20 w-64 h-64 bg-emerald-500 opacity-20" style={{ borderRadius: '40% 60% 70% 30% / 40% 50% 60% 50%' }} />
                <div className="absolute -bottom-32 -left-10 w-80 h-80 bg-teal-400 opacity-10" style={{ borderRadius: '60% 40% 30% 70% / 60% 30% 70% 40%' }} />
                
                <div className="relative z-10 max-w-[80%]">
                    <Sparkles className="w-6 h-6 text-emerald-400 mb-4" />
                    <h2 className="text-3xl md:text-4xl font-bold mb-3">{title}</h2>
                    {shortDesc && <p className="text-emerald-200/80 text-sm leading-relaxed">{shortDesc}</p>}
                </div>
            </div>
        ),

        // 9. Retro Pop Art
        (
            <div className="w-full h-full bg-purple-600 flex items-center justify-center p-8 relative overflow-hidden border-8 border-black">
                <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(black 15%, transparent 16%)', backgroundSize: '10px 10px', backgroundPosition: '0 0, 5px 5px' }} />
                <div className="relative z-10 bg-yellow-400 border-4 border-black p-6 rotate-[-2deg] shadow-[8px_8px_0px_rgba(0,0,0,1)] max-w-full">
                    <h2 className="text-2xl md:text-3xl font-black text-black uppercase tracking-tight line-clamp-2">{title}</h2>
                    {shortDesc && <p className="text-black font-bold mt-2 text-sm border-t-2 border-black pt-2 line-clamp-1">{shortDesc}</p>}
                </div>
            </div>
        ),

        // 10. Minimal Split Split
        (
            <div className="w-full h-full flex relative overflow-hidden">
                <div className="w-2/3 h-full bg-theme-bg-elevated p-8 flex flex-col justify-center relative z-10">
                    <h2 className="text-2xl md:text-3xl font-bold text-theme-text-primary mb-2">{title}</h2>
                    {shortDesc && <p className="text-theme-text-muted text-sm leading-relaxed">{shortDesc}</p>}
                </div>
                <div className="w-1/3 h-full bg-indigo-500 relative flex flex-col items-center justify-center">
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                    <div className="relative z-10 flex flex-col items-center">
                        <Avatar />
                        <span className="mt-3 text-xs font-bold text-theme-text-primary uppercase tracking-wider">{creatorName}</span>
                    </div>
                </div>
                <div className="absolute top-0 left-[66.66%] w-8 h-full bg-theme-bg-elevated -skew-x-12 origin-top transform -translate-x-4 z-20 border-r-4 border-indigo-400" />
            </div>
        )
    ];

    return (
        <div className="w-full h-full">
            {designs[index]}
        </div>
    );
};

export default DynamicBanner;
