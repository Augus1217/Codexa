import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import axios from 'axios';
import BASE_URL from '../../auth/baseURL';
import { setTeamDetail, removeTeam, updateTeamInList } from '../../../utils/projectSlice';
import TeamMembersPanel from './TeamMembersPanel';
import TeamSettingsPanel from './TeamSettingsPanel';
import ProjectListView from '../Projects/ProjectListView';
import TeamAnalytics from './TeamAnalytics';
import TeamOnboardingPanel from './TeamOnboardingPanel';
import DeleteConfirmModal from '../DeleteConfirmModal';
import AlertModal from '../AlertModal';
import { getVanityProjectUrl, getVanityTeamUrl } from '../../../utils/vanityUrls';
import { MessageCircle, ChevronDown, MoreVertical, Pencil, Trash2, X, Users, SlidersHorizontal, Check } from 'lucide-react';
import { WritingBenchContent, ExpandableMistBlock } from '../../../components/WritingBench';
import GlowTabBar from '@/components/ui/GlowTabBar';
import TeamPresenceBadge from '@/components/TeamPresenceBadge';

const TeamDetail = ({ teamId, onBack }) => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const cachedDetail = useSelector(store => store.projects?.teamDetails?.[teamId]);
    const [team, setTeam] = useState(cachedDetail?.team || null);
    const [membership, setMembership] = useState(cachedDetail?.membership || null);
    const [loading, setLoading] = useState(!cachedDetail?.isFetched);
    const [error, setError] = useState(null);
    const location = useLocation();
    const [activeTab, setActiveTab] = useState(location.state?.initialTab || 'projects');
    const cachedProjects = useSelector(store => store.projects?.teamProjects?.[teamId]?.projects);
    const [analyticsProjects, setAnalyticsProjects] = useState(cachedProjects || []);
    const [analyticsProjectId, setAnalyticsProjectId] = useState('all');
    const [analyticsTimeRange, setAnalyticsTimeRange] = useState('30');
    const [analyticsFilterOpen, setAnalyticsFilterOpen] = useState(false);
    const [uploadingLogo, setUploadingLogo] = useState(false);
    const [logoMenuOpen, setLogoMenuOpen] = useState(false);
    const [logoPreviewOpen, setLogoPreviewOpen] = useState(false);
    const analyticsFilterRef = useRef(null);
    const logoMenuRef = useRef(null);
    const logoInputRef = useRef(null);

    const handleLogoChange = async (e) => {
        const file = e.target.files?.[0];
        if (!file || !team) return;

        setLogoMenuOpen(false);
        setUploadingLogo(true);
        const uploadForm = new FormData();
        uploadForm.append("logo", file);

        try {
            const res = await axios.post(`${BASE_URL}/teams/${team._id}/logo/upload`, uploadForm, {
                headers: { 'Content-Type': 'multipart/form-data' },
                withCredentials: true
            });
            const updatedTeam = { ...team, logo: res.data.logo };
            setTeam(updatedTeam);
            dispatch(setTeamDetail({ teamId, team: updatedTeam, membership }));
            dispatch(updateTeamInList(updatedTeam));
            setAlertData({ type: 'success', title: 'Logo Updated', message: 'Team logo updated successfully!' });
        } catch (err) {
            setAlertData({ type: 'error', message: err.response?.data?.message || 'Failed to upload logo' });
        } finally {
            setUploadingLogo(false);
            e.target.value = '';
        }
    };

    const handleDeleteLogo = async () => {
        if (!team || !team.logo) return;

        setLogoMenuOpen(false);
        setUploadingLogo(true);
        try {
            const res = await axios.patch(
                `${BASE_URL}/teams/${team._id}`,
                { name: team.name, description: team.description, logo: '' },
                { withCredentials: true }
            );
            const updatedTeam = res.data?.team || { ...team, logo: '' };
            setTeam(updatedTeam);
            dispatch(setTeamDetail({ teamId, team: updatedTeam, membership }));
            dispatch(updateTeamInList(updatedTeam));
            setAlertData({ type: 'success', title: 'Logo Removed', message: 'Team logo reset to default.' });
        } catch (err) {
            setAlertData({ type: 'error', message: err.response?.data?.error || 'Failed to remove logo' });
        } finally {
            setUploadingLogo(false);
        }
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (analyticsFilterRef.current && !analyticsFilterRef.current.contains(event.target)) {
                setAnalyticsFilterOpen(false);
            }
            if (logoMenuRef.current && !logoMenuRef.current.contains(event.target)) {
                setLogoMenuOpen(false);
            }
        };
        const handleEsc = (event) => {
            if (event.key === 'Escape') {
                setAnalyticsFilterOpen(false);
                setLogoPreviewOpen(false);
                setLogoMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        window.addEventListener('keydown', handleEsc);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            window.removeEventListener('keydown', handleEsc);
        };
    }, []);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);
    const [archiving, setArchiving] = useState(false);
    const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
    const [leaving, setLeaving] = useState(false);
    const [alertData, setAlertData] = useState(null);

    useEffect(() => {
        if (!cachedDetail?.isFetched) {
            fetchTeam();
        } else {
            setTeam(cachedDetail.team);
            setMembership(cachedDetail.membership);
            setLoading(false);
        }
    }, [teamId, cachedDetail?.isFetched]);

    const fetchTeam = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`${BASE_URL}/teams/${teamId}`, { withCredentials: true });
            setTeam(res.data.team);
            setMembership(res.data.membership);
            dispatch(setTeamDetail({ teamId, team: res.data.team, membership: res.data.membership }));
        } catch (err) {
            setError(err.response?.data?.error || "Failed to load team");
        } finally {
            setLoading(false);
        }
    };

    const handleLeave = async () => {
        setLeaving(true);
        try {
            await axios.post(`${BASE_URL}/teams/${teamId}/leave`, {}, { withCredentials: true });
            dispatch(removeTeam(teamId));
            setIsLeaveModalOpen(false);
            onBack();
        } catch (err) {
            setAlertData({ type: 'error', message: err.response?.data?.error || "Failed to leave team" });
            setLeaving(false);
        }
    };

    const handleArchive = async () => {
        setArchiving(true);
        try {
            await axios.patch(`${BASE_URL}/teams/${teamId}/archive`, {}, { withCredentials: true });
            dispatch(removeTeam(teamId));
            setIsArchiveModalOpen(false);
            onBack();
        } catch (err) {
            setAlertData({ type: 'error', message: err.response?.data?.error || "Failed to archive team" });
            setArchiving(false);
        }
    };

    const handleDelete = async () => {
        setDeleting(true);
        try {
            await axios.delete(`${BASE_URL}/teams/${teamId}`, { withCredentials: true });
            dispatch(removeTeam(teamId));
            setIsDeleteModalOpen(false);
            onBack();
        } catch (err) {
            setAlertData({ type: 'error', message: err.response?.data?.error || "Failed to delete team" });
            setDeleting(false);
        }
    };

    if (loading) {
        return (
            <div className="w-full h-full flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="w-full p-4 md:p-8 text-center">
                <p className="text-red-400 mb-4">{error}</p>
                <button onClick={onBack} className="text-white hover:underline">Go Back</button>
            </div>
        );
    }

    return (
        <div className="w-full min-h-screen mx-auto p-5 md:p-10 font-sans animate-in fade-in zoom-in-95 duration-300 bg-transparent">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <div>
                    <button onClick={onBack} className="text-theme-text-disabled hover:text-theme-text-primary flex items-center gap-2 text-sm mb-4 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m15 18l-6-6l6-6" /></svg>
                        Back to Teams
                    </button>
                    <div className="flex flex-wrap items-center gap-2.5">
                        <h1 className="text-3xl font-bold text-theme-text-primary tracking-tight">{team.name}</h1>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${team.status === 'active' ? 'bg-[#0070F3]/15 text-[#3291FF]' : 'bg-white/[0.08] text-zinc-300'}`}>
                            {team.status.toUpperCase()}
                        </span>
                    </div>
                    {team.description && (
                        <div className="mt-2.5 max-w-2xl">
                            <ExpandableMistBlock collapsedHeight={88} mistColor="#000000">
                                <WritingBenchContent
                                    value={team.description}
                                    fallbackMode="markdown"
                                    className="wb-inline-compact text-zinc-400"
                                />
                            </ExpandableMistBlock>
                        </div>
                    )}
                </div>

                <div className="flex flex-wrap gap-3 items-center">
                    {activeTab === 'analytics' && (() => {
                        const timeOptions = [
                            { label: 'Last 7 Days', short: '7 Days', value: '7' },
                            { label: 'Last 30 Days', short: '30 Days', value: '30' },
                            { label: 'All Time', short: 'All Time', value: 'all' }
                        ];
                        const selectedProject = analyticsProjects.find(p => String(p._id) === String(analyticsProjectId));
                        const selectedTime = timeOptions.find(t => t.value === analyticsTimeRange) || timeOptions[1];
                        const summaryText = analyticsProjectId === 'all' && analyticsTimeRange === 'all'
                            ? 'Filters'
                            : analyticsProjectId === 'all'
                                ? selectedTime.short
                                : analyticsTimeRange === 'all'
                                    ? (selectedProject?.title || 'Project')
                                    : `${selectedProject?.title || 'Project'} · ${selectedTime.short}`;
                        const activeCount = (analyticsProjectId !== 'all' ? 1 : 0) + (analyticsTimeRange !== 'all' ? 1 : 0);
                        const canReset = analyticsProjectId !== 'all' || analyticsTimeRange !== '30';

                        return (
                            <div className="relative" ref={analyticsFilterRef}>
                                <button
                                    type="button"
                                    onClick={() => setAnalyticsFilterOpen(prev => !prev)}
                                    aria-haspopup="menu"
                                    aria-expanded={analyticsFilterOpen}
                                    className="h-11 px-4 rounded-2xl bg-[#0b0c0f] hover:bg-[#12141a] text-sm font-semibold text-zinc-200 hover:text-white inline-flex items-center justify-between gap-2.5 transition-colors cursor-pointer max-w-[260px] sm:max-w-[300px]"
                                >
                                    <span className="inline-flex items-center gap-2 min-w-0">
                                        <SlidersHorizontal size={15} className="shrink-0 text-zinc-400" />
                                        <span className="truncate">{summaryText}</span>
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 shrink-0">
                                        {activeCount > 0 && (
                                            <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-white text-black text-[10px] font-bold inline-flex items-center justify-center leading-none">
                                                {activeCount}
                                            </span>
                                        )}
                                        <ChevronDown
                                            size={15}
                                            className={`text-zinc-400 transition-transform duration-200 ${analyticsFilterOpen ? 'rotate-180' : ''}`}
                                        />
                                    </span>
                                </button>

                                <AnimatePresence>
                                    {analyticsFilterOpen && (
                                        <motion.div
                                            role="menu"
                                            aria-label="Analytics filters"
                                            initial={{ opacity: 0, y: -6, scale: 0.98 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: -6, scale: 0.98 }}
                                            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                                            className={`absolute right-0 top-full mt-2 z-50 ${analyticsProjects.length > 0 ? 'w-[min(460px,calc(100vw-2rem))] sm:max-w-[calc(100vw-7.5rem)]' : 'w-[min(280px,calc(100vw-2rem))]'} rounded-2xl bg-[#0b0c0f] shadow-[0_20px_56px_rgba(0,0,0,0.78)] p-2.5 overflow-hidden`}
                                        >
                                            <div className="flex items-center justify-between px-2 py-1.5 mb-1.5">
                                                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                                                    Filter Analytics
                                                </span>
                                                {canReset && (
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setAnalyticsProjectId('all');
                                                            setAnalyticsTimeRange('30');
                                                        }}
                                                        className="text-[11px] font-semibold text-zinc-300 hover:text-white transition-colors cursor-pointer"
                                                    >
                                                        Reset
                                                    </button>
                                                )}
                                            </div>

                                            <div className={`max-h-[70vh] overflow-y-auto scrollbar-none custom-scrollbar grid grid-cols-1 gap-2 ${analyticsProjects.length > 0 ? 'sm:grid-cols-2' : ''}`}>
                                                {/* Time Range Section */}
                                                <div className="min-w-0 rounded-xl bg-white/[0.025] p-1.5">
                                                    <div className="px-2.5 pt-1 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                                                        Time Range
                                                    </div>
                                                    <div className="space-y-0.5 max-h-[260px] overflow-y-auto scrollbar-none custom-scrollbar">
                                                        {timeOptions.map(tab => {
                                                            const selected = analyticsTimeRange === tab.value;
                                                            return (
                                                                <button
                                                                    type="button"
                                                                    role="menuitemradio"
                                                                    aria-checked={selected}
                                                                    key={`time-${tab.value}`}
                                                                    onClick={() => setAnalyticsTimeRange(tab.value)}
                                                                    className={`w-full text-left px-3 py-2 rounded-lg text-[13px] flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                                                                        selected
                                                                            ? 'bg-white/[0.1] text-white font-semibold'
                                                                            : 'text-zinc-300 hover:text-white hover:bg-white/[0.05] font-medium'
                                                                    }`}
                                                                >
                                                                    <span className="truncate">{tab.label}</span>
                                                                    {selected && <Check size={14} className="shrink-0 text-white" />}
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                </div>

                                                {/* Project Section */}
                                                {analyticsProjects.length > 0 && (
                                                    <div className="min-w-0 rounded-xl bg-white/[0.025] p-1.5">
                                                        <div className="px-2.5 pt-1 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                                                            Project
                                                        </div>
                                                        <div className="space-y-0.5 max-h-[260px] overflow-y-auto scrollbar-none custom-scrollbar">
                                                            {[
                                                                { value: 'all', label: 'All Projects' },
                                                                ...analyticsProjects.map(p => ({ value: p._id, label: p.title }))
                                                            ].map(opt => {
                                                                const selected = String(analyticsProjectId) === String(opt.value);
                                                                return (
                                                                    <button
                                                                        type="button"
                                                                        role="menuitemradio"
                                                                        aria-checked={selected}
                                                                        key={`project-${opt.value}`}
                                                                        onClick={() => setAnalyticsProjectId(opt.value)}
                                                                        className={`w-full text-left px-3 py-2 rounded-lg text-[13px] flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                                                                            selected
                                                                                ? 'bg-white/[0.1] text-white font-semibold'
                                                                                : 'text-zinc-300 hover:text-white hover:bg-white/[0.05] font-medium'
                                                                        }`}
                                                                    >
                                                                        <span className="truncate">{opt.label}</span>
                                                                        {selected && <Check size={14} className="shrink-0 text-white" />}
                                                                    </button>
                                                                );
                                                            })}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        );
                    })()}

                    {activeTab === 'settings' ? (
                        <div className="flex items-start gap-2.5 shrink-0">
                            <button
                                type="button"
                                onClick={() => setLogoPreviewOpen(true)}
                                className="relative w-28 h-28 md:w-32 md:h-32 rounded-3xl bg-[#0b0c0f] flex items-center justify-center text-white text-3xl font-black shrink-0 overflow-hidden cursor-pointer group shadow-[0_12px_36px_rgba(0,0,0,0.55)] transition-transform duration-200 hover:scale-[1.02]"
                                title="View team logo"
                                aria-label="View team logo full screen"
                            >
                                {team.logo ? (
                                    <img src={team.logo} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" alt={team.name} />
                                ) : (
                                    <Users size={42} className="text-zinc-300" />
                                )}
                                {uploadingLogo && (
                                    <span className="absolute inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center">
                                        <span className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                    </span>
                                )}
                            </button>

                            {membership.role === 'leader' && (
                                <div className="relative" ref={logoMenuRef}>
                                    <button
                                        type="button"
                                        onClick={() => setLogoMenuOpen((prev) => !prev)}
                                        disabled={uploadingLogo}
                                        className="w-9 h-9 rounded-xl bg-[#0b0c0f] hover:bg-[#14171f] text-zinc-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50 shadow-[0_4px_16px_rgba(0,0,0,0.4)]"
                                        aria-label="Logo options"
                                        aria-haspopup="menu"
                                        aria-expanded={logoMenuOpen}
                                    >
                                        <MoreVertical size={17} />
                                    </button>

                                    <AnimatePresence>
                                        {logoMenuOpen && (
                                            <motion.div
                                                role="menu"
                                                aria-label="Team logo actions"
                                                initial={{ opacity: 0, y: -6, scale: 0.96 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, y: -6, scale: 0.96 }}
                                                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                                                className="absolute right-0 top-full mt-2 w-44 bg-[#0e1015]/95 backdrop-blur-xl rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.8)] p-1.5 z-50 space-y-0.5"
                                            >
                                                <button
                                                    type="button"
                                                    role="menuitem"
                                                    onClick={() => {
                                                        setLogoMenuOpen(false);
                                                        logoInputRef.current?.click();
                                                    }}
                                                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-[13px] font-semibold text-zinc-100 hover:bg-white/[0.1] transition-colors cursor-pointer"
                                                >
                                                    <Pencil size={14} className="text-zinc-300 shrink-0" />
                                                    <span>Edit Image</span>
                                                </button>
                                                <button
                                                    type="button"
                                                    role="menuitem"
                                                    disabled={!team.logo}
                                                    onClick={handleDeleteLogo}
                                                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-[13px] font-semibold text-red-400 hover:bg-red-500/12 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                                                >
                                                    <Trash2 size={14} className="shrink-0" />
                                                    <span>Delete Image</span>
                                                </button>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    <input
                                        ref={logoInputRef}
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={handleLogoChange}
                                        disabled={uploadingLogo}
                                    />
                                </div>
                            )}
                        </div>
                    ) : (
                        <button onClick={() => navigate('/app/discussions', { state: { openTeamId: teamId } })} className="text-zinc-400 hover:text-white transition-colors p-2.5 bg-[#0b0c0f] hover:bg-[#14171f] rounded-xl cursor-pointer" title="Team Discussion">
                            <MessageCircle size={19} />
                        </button>
                    )}
                    {membership.role !== 'leader' && (
                        <button onClick={() => setIsLeaveModalOpen(true)} className="bg-red-500/12 hover:bg-red-500/20 text-red-400 px-4 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer">
                            Leave Team
                        </button>
                    )}
                </div>
            </div>

            {/* Tabs */}
            <GlowTabBar
                tabs={[
                    { id: 'analytics', label: 'Analytics' },
                    { id: 'projects', label: 'Projects' },
                    { id: 'members', label: 'Members' },
                    { id: 'onboarding', label: 'Onboarding' },
                    { id: 'settings', label: 'Settings' },
                ]}
                activeTab={activeTab}
                onChange={setActiveTab}
                layoutId="teamDetailActiveTab"
                className="mb-8"
            />

            {/* Content */}
            <div className="min-h-[400px]">
                {activeTab === 'projects' && (
                    <ProjectListView 
                        teamId={teamId} 
                        onProjectSelect={(project) => {
                            const enrichedProject = { ...project, teamName: team.name };
                            navigate(getVanityProjectUrl(enrichedProject), {
                                state: {
                                    returnTo: getVanityTeamUrl(team),
                                    returnTab: 'projects',
                                    returnLabel: `Back to ${team.name} Projects`,
                                },
                            });
                        }} 
                    />
                )}
                {activeTab === 'members' && (
                    <TeamMembersPanel 
                        teamId={teamId} 
                        myRole={membership.role} 
                        ownerId={team.ownerId?._id || team.ownerId} 
                    />
                )}
                {activeTab === 'onboarding' && (
                    <TeamOnboardingPanel 
                        teamId={teamId} 
                    />
                )}
                {activeTab === 'settings' && (
                    <TeamSettingsPanel 
                        team={team} 
                        myRole={membership.role} 
                        onUpdate={fetchTeam} 
                        onArchive={() => setIsArchiveModalOpen(true)}
                        onDelete={() => setIsDeleteModalOpen(true)}
                    />
                )}
                {activeTab === 'analytics' && (
                    <TeamAnalytics
                        teamId={teamId}
                        selectedProjectId={analyticsProjectId}
                        timeRange={analyticsTimeRange}
                        onProjectsLoaded={setAnalyticsProjects}
                    />
                )}
            </div>
            <DeleteConfirmModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleDelete}
                itemType="Team"
                itemName={team?.name}
                loading={deleting}
            />
            <DeleteConfirmModal
                isOpen={isArchiveModalOpen}
                onClose={() => setIsArchiveModalOpen(false)}
                onConfirm={handleArchive}
                title="Archive Team"
                itemType="Team"
                itemName={team?.name}
                requiredText="ARCHIVE"
                description="You are about to archive this team. This will perform a soft-delete and hide it from active lists."
                warning="Archived teams are moved out of active workflow."
                buttonText="Archive Team"
                theme="amber"
                loading={archiving}
            />
            <DeleteConfirmModal
                isOpen={isLeaveModalOpen}
                onClose={() => setIsLeaveModalOpen(false)}
                onConfirm={handleLeave}
                title="Leave Team"
                itemType="Team"
                itemName={team?.name}
                requiredText="LEAVE"
                description="You are about to leave this team and renounce your access."
                warning="You will need a new invitation code to rejoin this team."
                buttonText="Leave Team"
                theme="red"
                loading={leaving}
            />
            <AlertModal
                isOpen={!!alertData}
                onClose={() => setAlertData(null)}
                {...alertData}
            />

            {createPortal(
                <AnimatePresence>
                    {logoPreviewOpen && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            onClick={() => setLogoPreviewOpen(false)}
                            className="fixed inset-0 z-[10000] bg-black/70 backdrop-blur-2xl flex items-center justify-center p-6"
                            role="dialog"
                            aria-modal="true"
                            aria-label={`${team?.name} logo preview`}
                        >
                            <button
                                type="button"
                                onClick={() => setLogoPreviewOpen(false)}
                                className="absolute top-6 right-6 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                                aria-label="Close logo preview"
                            >
                                <X size={20} />
                            </button>

                            <motion.div
                                initial={{ opacity: 0, scale: 0.88 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                                onClick={(e) => e.stopPropagation()}
                                className="w-[min(420px,80vw)] h-[min(420px,80vw)] rounded-[2.25rem] overflow-hidden bg-[#0b0c0f] shadow-[0_32px_90px_rgba(0,0,0,0.85)] flex items-center justify-center"
                            >
                                {team?.logo ? (
                                    <img
                                        src={team.logo}
                                        alt={team.name}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <Users size={112} className="text-zinc-300" />
                                )}
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>,
                document.body
            )}
            <TeamPresenceBadge teamId={teamId} floating />
        </div>
    );
};

export default TeamDetail;
