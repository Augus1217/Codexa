import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UserSettings, AppSettings, ActivitySettings, LogoutPart, Support } from "./SettingsNavigation";
import PasswordSecuritySettings from "./UserSettings/PassAndSecurity";
import BlockSettings from "./UserSettings/BlockSettings";
import FamilyCenter from "./UserSettings/FamilyCenter";
import Notifications from "./UserSettings/Notifications";
import DataAndPrivacy from "./UserSettings/DataAndPrivacy";
import AccountAndPrivacy from "./UserSettings/AccountAndPrivacy";
import Accessibility from "./AppSettings/Accessibility";
import Appearance from "./AppSettings/Appearance";
import VoiceAndVideo from "./AppSettings/VoiceAndVideo";
import Chats from "./AppSettings/Chats";
import ActivityPrivacy from "./ActivitySettings/ActivityPrivacy";
import HelpCenter from "./Support/HelpCenter";
import PrivacyAndPolicy from "./Support/PrivacyAndPolicy";
import AboutUs from "./Support/AboutUs";
import axios from "axios";
import ContentAndSocial from "./UserSettings/ContentAndSocial";
import { useDispatch } from "react-redux";
import BASE_URL from "../../Pages/auth/baseURL";
import { removeUser } from "../../utils/userSlice";
import { useNavigate } from "react-router-dom";

// Content mapping
const contentMap = {
    //user settings
    "Password & Security": <PasswordSecuritySettings />,
    "Account Privacy": <AccountAndPrivacy />,
    "Blocked Connections": <BlockSettings />,
    "Family Center": <FamilyCenter />,
    "Notifications": <Notifications />,
    "Data & Privacy": <DataAndPrivacy />,
    "Content & Social": <ContentAndSocial />,

    //app settings
    "Appearance": <Appearance />,
    "Accessibility": <Accessibility />,
    "Voice & Video": <VoiceAndVideo />,
    "Chats": <Chats />,

    //activity settings
    "Activity Privacy": <ActivityPrivacy />,

    //support
    "Help Center": <HelpCenter />,
    "Privacy & Policy": <PrivacyAndPolicy />,
    "About Us": <AboutUs />

};
const SettingContent = ({ activeSetting }) => {
    return contentMap[activeSetting] || (
        <p className="text-secondary ">
            <span className="text-accent">{`> ${activeSetting}`}</span> panel is loading...
        </p>
    );
};

// Main Component
const Settings = () => {
    const dispatch = useDispatch();
    const [isSignOuting, setIsSignOuting] = useState(false);
    const [active, setActive] = useState(UserSettings[0].name);
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isMobileOpen, setIsMobileOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const navigate = useNavigate();

    const filteredUserSettings = useMemo(() => {
        return UserSettings.filter(item =>
            item.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [searchTerm]);

    const filteredAppSettings = useMemo(() => {
        return AppSettings.filter(item =>
            item.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [searchTerm]);

    const filteredActivitySettings = useMemo(() => {
        return ActivitySettings.filter(item =>
            item.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [searchTerm]);

    const filteredLogoutPart = useMemo(() => {
        return LogoutPart.filter(item =>
            item.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [searchTerm]);

    const filteredSupport = useMemo(() => {
        return Support.filter(item =>
            item.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [searchTerm]);

    const handleLogout = async () => {
        try {
            setIsSignOuting(true);
            await axios.post(`${BASE_URL}/auth/signout`, {}, { withCredentials: true });
            dispatch(removeUser());
        } catch (err) {
            console.error("Logout failed:", err);
        } finally {
            setIsSignOuting(false);
            window.location.href = "/login";
        }
    };

    const renderSettingItem = (item, isLogout = false) => {
        const isActive = active === item.name;

        const handleClick = () => {
            if (isLogout) {
                handleLogout();
            } else if (contentMap[item.name]) {
                setActive(item.name);
            } else if (item.path) {
                navigate(item.path);
            } else {
                setActive(item.name);
            }
            if (isMobileOpen) setIsMobileOpen(false);
        };

        return (
            <div key={item.id || item.name} className="relative group">
                <button
                    role="tab"
                    aria-selected={isActive}
                    id={`tab-${item.name}`}
                    onClick={handleClick}
                    className={`w-full relative rounded-xl cursor-pointer transition-all duration-200 flex items-center ${
                        isCollapsed
                            ? "justify-center p-3"
                            : "px-3.5 py-2.5 gap-3 text-left"
                    } ${
                        isLogout
                            ? "bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20"
                            : isActive
                            ? "bg-gradient-to-r from-white/15 to-white/5 border border-white/20 text-theme-text-primary shadow-sm"
                            : "text-theme-text-muted hover:text-theme-text-primary hover:bg-theme-border-primary/5 border border-transparent"
                    }`}
                >
                    {/* SVG Icon */}
                    <span className={`shrink-0 flex items-center justify-center transition-transform duration-200 ${
                        isActive ? "scale-110 text-theme-text-primary [&_path]:fill-white" : "text-theme-text-muted [&_path]:fill-zinc-400 group-hover:[&_path]:fill-white"
                    }`}>
                        {item.globalSVG}
                    </span>

                    {/* Text Label - Hidden when collapsed */}
                    {!isCollapsed && (
                        <span className="truncate text-sm font-medium tracking-wide flex-1">
                            {item.name}
                        </span>
                    )}

                    {/* Active indicator when expanded */}
                    {!isCollapsed && isActive && !isLogout && (
                        <span className="text-[10px] text-theme-text-primary/80 shrink-0">
                            ▶
                        </span>
                    )}
                </button>

                {/* Floating Tooltip in Collapsed Mode */}
                {isCollapsed && (
                    <div className="absolute left-full top-1/2 -translate-y-1/2 ml-3 px-3 py-1.5 bg-theme-bg-elevated border border-theme-border-primary/10 text-theme-text-primary text-xs font-semibold rounded-lg shadow-2xl whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50">
                        {item.name}
                    </div>
                )}
            </div>
        );
    };

    const sidebarContent = (
        <div className="flex flex-col h-full">
            {/* Sidebar Header */}
            <div className="p-3.5 border-b border-secondary flex items-center justify-between shrink-0">
                {isCollapsed ? (
                    /* When Minimized: Clickable card to expand */
                    <button
                        onClick={() => setIsCollapsed(false)}
                        className="w-full flex flex-col items-center justify-center gap-1 p-1.5 rounded-xl bg-theme-border-primary/5 hover:bg-white/10 text-theme-text-muted hover:text-theme-text-primary transition-all group"
                        title="Expand sidebar"
                    >
                        <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center text-theme-text-primary">
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 animate-[spin_4s_linear_infinite]" viewBox="0 0 24 24">
                                <path fill="currentColor" fillRule="evenodd" d="M14.279 2.152C13.909 2 13.439 2 12.5 2s-1.408 0-1.779.152a2 2 0 0 0-1.09 1.083c-.094.223-.13.484-.145.863a1.62 1.62 0 0 1-.796 1.353a1.64 1.64 0 0 1-1.579.008c-.338-.178-.583-.276-.825-.308a2.03 2.03 0 0 0-1.49.396c-.318.242-.553.646-1.022 1.453c-.47.807-.704 1.21-.757 1.605c-.07.526.074 1.058.4 1.479c.148.192.357.353.68.555c.477.297.783.803.783 1.361s-.306 1.064-.782 1.36c-.324.203-.533.364-.682.556a2 2 0 0 0-.399 1.479c.053.394.287.798.757 1.605s.704 1.21 1.022 1.453c.424.323.96.465 1.49.396c.242-.032.487-.13.825-.308a1.64 1.64 0 0 1 1.58.008c.486.28.774.795.795 1.353c.015.38.051.64.145.863c.204.49.596.88 1.09 1.083c.37.152.84.152 1.779.152s1.409 0 1.779-.152a2 2 0 0 0 1.09-1.083c.094-.223.13-.483.145-.863c.02-.558.309-1.074.796-1.353a1.64 1.64 0 0 1 1.579-.008c.338.178.583.276.825.308c.53.07 1.066-.073 1.49-.396c.318-.242.553-.646 1.022-1.453c.47-.807.704-1.21.757-1.605a2 2 0 0 0-.4-1.479c-.148-.192-.357-.353-.68-.555c-.477-.297-.783-.803-.783-1.361s.306-1.064.782-1.36c.324-.203.533-.364.682-.556a2 2 0 0 0 .399-1.479c-.053-.394-.287-.798-.757-1.605s-.704-1.21-1.022-1.453a2.03 2.03 0 0 0-1.49-.396c-.242.032-.487.13-.825.308a1.64 1.64 0 0 1-1.58-.008a1.62 1.62 0 0 1-.795-1.353c-.015-.38-.051-.64-.145-.863a2 2 0 0 0-1.09-1.083" clipRule="evenodd" opacity="0.3" />
                                <path fill="currentColor" d="M15.523 12c0 1.657-1.354 3-3.023 3s-3.023-1.343-3.023-3S10.83 9 12.5 9s3.023 1.343 3.023 3" />
                            </svg>
                        </div>
                        <svg className="w-3.5 h-3.5 text-theme-text-muted group-hover:text-theme-text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                        </svg>
                    </button>
                ) : (
                    /* When Expanded: Show title and Minimize Button */
                    <>
                        <div className="flex items-center gap-3 overflow-hidden">
                            <div className="w-8 h-8 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0 text-theme-text-primary">
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 animate-[spin_4s_linear_infinite]" viewBox="0 0 24 24">
                                    <path fill="currentColor" fillRule="evenodd" d="M14.279 2.152C13.909 2 13.439 2 12.5 2s-1.408 0-1.779.152a2 2 0 0 0-1.09 1.083c-.094.223-.13.484-.145.863a1.62 1.62 0 0 1-.796 1.353a1.64 1.64 0 0 1-1.579.008c-.338-.178-.583-.276-.825-.308a2.03 2.03 0 0 0-1.49.396c-.318.242-.553.646-1.022 1.453c-.47.807-.704 1.21-.757 1.605c-.07.526.074 1.058.4 1.479c.148.192.357.353.68.555c.477.297.783.803.783 1.361s-.306 1.064-.782 1.36c-.324.203-.533.364-.682.556a2 2 0 0 0-.399 1.479c.053.394.287.798.757 1.605s.704 1.21 1.022 1.453c.424.323.96.465 1.49.396c.242-.032.487-.13.825-.308a1.64 1.64 0 0 1 1.58.008c.486.28.774.795.795 1.353c.015.38.051.64.145.863c.204.49.596.88 1.09 1.083c.37.152.84.152 1.779.152s1.409 0 1.779-.152a2 2 0 0 0 1.09-1.083c.094-.223.13-.483.145-.863c.02-.558.309-1.074.796-1.353a1.64 1.64 0 0 1 1.579-.008c.338.178.583.276.825.308c.53.07 1.066-.073 1.49-.396c.318-.242.553-.646 1.022-1.453c.47-.807.704-1.21.757-1.605a2 2 0 0 0-.4-1.479c-.148-.192-.357-.353-.68-.555c-.477-.297-.783-.803-.783-1.361s.306-1.064.782-1.36c.324-.203.533-.364.682-.556a2 2 0 0 0 .399-1.479c-.053-.394-.287-.798-.757-1.605s-.704-1.21-1.022-1.453a2.03 2.03 0 0 0-1.49-.396c-.242.032-.487.13-.825.308a1.64 1.64 0 0 1-1.58-.008a1.62 1.62 0 0 1-.795-1.353c-.015-.38-.051-.64-.145-.863a2 2 0 0 0-1.09-1.083" clipRule="evenodd" opacity="0.3" />
                                    <path fill="currentColor" d="M15.523 12c0 1.657-1.354 3-3.023 3s-3.023-1.343-3.023-3S10.83 9 12.5 9s3.023 1.343 3.023 3" />
                                </svg>
                            </div>
                            <h2 className="text-lg font-bold text-theme-text-primary tracking-tight">
                                Settings
                            </h2>
                        </div>

                        {/* Minimize Button - only shown in expanded desktop mode */}
                        <button
                            onClick={() => setIsCollapsed(true)}
                            className="hidden md:flex p-1.5 rounded-lg bg-theme-border-primary/5 hover:bg-white/10 text-theme-text-muted hover:text-theme-text-primary transition-colors"
                            title="Minimize sidebar"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
                            </svg>
                        </button>

                        {/* Mobile Close Button */}
                        <button
                            onClick={() => setIsMobileOpen(false)}
                            className="md:hidden p-1.5 rounded-lg bg-theme-border-primary/5 hover:bg-white/10 text-theme-text-muted hover:text-theme-text-primary"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </>
                )}
            </div>

            {/* Search Bar - Hidden when Collapsed */}
            {!isCollapsed && (
                <div className="p-3 border-b border-secondary/50 shrink-0">
                    <div className="relative">
                        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-text-disabled" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <input
                            type="text"
                            placeholder="Search settings..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-9 pr-3 py-2 bg-base-200 border border-secondary rounded-xl text-xs text-theme-text-primary focus:outline-none focus:border-white/30 transition-colors placeholder:text-theme-text-disabled"
                        />
                    </div>
                </div>
            )}

            {/* Scrollable Navigation List */}
            <div className="flex-1 overflow-y-auto scrollbar-none overflow-x-hidden custom-scrollbar p-2 space-y-4">
                {/* User Settings */}
                {filteredUserSettings.length > 0 && (
                    <div>
                        {!isCollapsed && (
                            <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-theme-text-disabled">
                                User Settings
                            </div>
                        )}
                        <div className="space-y-1">
                            {filteredUserSettings.map(item => renderSettingItem(item))}
                        </div>
                    </div>
                )}

                {/* App Settings */}
                {filteredAppSettings.length > 0 && (
                    <div>
                        {!isCollapsed && (
                            <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-theme-text-disabled">
                                App Settings
                            </div>
                        )}
                        <div className="space-y-1">
                            {filteredAppSettings.map(item => renderSettingItem(item))}
                        </div>
                    </div>
                )}

                {/* Activity Settings */}
                {filteredActivitySettings.length > 0 && (
                    <div>
                        {!isCollapsed && (
                            <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-theme-text-disabled">
                                Activity Settings
                            </div>
                        )}
                        <div className="space-y-1">
                            {filteredActivitySettings.map(item => renderSettingItem(item))}
                        </div>
                    </div>
                )}

                {/* Support & Necessity */}
                {filteredSupport.length > 0 && (
                    <div>
                        {!isCollapsed && (
                            <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-theme-text-disabled">
                                Necessity
                            </div>
                        )}
                        <div className="space-y-1">
                            {filteredSupport.map(item => renderSettingItem(item))}
                        </div>
                    </div>
                )}

                {/* Logout */}
                {filteredLogoutPart.length > 0 && (
                    <div className="pt-2 border-t border-secondary/50">
                        <div className="space-y-1">
                            {filteredLogoutPart.map(item => renderSettingItem(item, true))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );

    return (
        <div data-theme="caramellatte" className="bg-theme-bg-primary min-h-screen flex text-theme-text-primary relative overflow-hidden font-sans">
            {/* Desktop Docked Sidebar */}
            <aside className={`hidden md:block h-screen sticky top-0 border-r border-secondary bg-base-100 transition-all duration-300 z-20 shrink-0 ${
                isCollapsed ? "w-20" : "w-72 lg:w-80"
            }`}>
                {sidebarContent}
            </aside>

            {/* Mobile Drawer Sidebar */}
            <AnimatePresence>
                {isMobileOpen && (
                    <div className="fixed inset-0 z-50 md:hidden">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsMobileOpen(false)}
                            className="absolute inset-0 bg-theme-bg-primary/60 backdrop-blur-sm"
                        />
                        <motion.aside
                            initial={{ x: -320 }}
                            animate={{ x: 0 }}
                            exit={{ x: -320 }}
                            transition={{ duration: 0.25 }}
                            className="absolute left-0 top-0 h-full w-72 bg-base-100 border-r border-secondary shadow-2xl z-10"
                        >
                            {sidebarContent}
                        </motion.aside>
                    </div>
                )}
            </AnimatePresence>

            {/* Main Content Area */}
            <main className="flex-1 h-screen overflow-y-auto scrollbar-none custom-scrollbar flex flex-col min-w-0">
                {/* Content Header */}
                <div className="sticky top-0 z-10 bg-theme-bg-primary/80 backdrop-blur-md border-b border-white/[0.06] p-4 sm:p-6 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        {/* Mobile Toggle Button */}
                        <button
                            onClick={() => setIsMobileOpen(true)}
                            className="md:hidden p-2 rounded-xl bg-theme-border-primary/5 hover:bg-white/10 text-theme-text-primary border border-theme-border-primary/10"
                            aria-label="Open settings menu"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        </button>

                        {/* Desktop Expand Button if Collapsed */}
                        {isCollapsed && (
                            <button
                                onClick={() => setIsCollapsed(false)}
                                className="hidden md:flex p-2 rounded-xl bg-theme-border-primary/5 hover:bg-white/10 text-theme-text-primary border border-theme-border-primary/10 transition-colors"
                                title="Expand Settings Sidebar"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                                </svg>
                            </button>
                        )}

                        <div>
                            <h1 className="text-xl sm:text-2xl font-bold text-theme-text-primary flex items-center gap-2">
                                <span className="text-theme-text-primary/40 font-normal hidden sm:inline">Settings /</span>
                                {active}
                            </h1>
                        </div>
                    </div>
                </div>

                {/* Setting Panel Content */}
                <div className="flex-1 p-4 sm:p-6 lg:p-8">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={active}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                        >
                            <SettingContent activeSetting={active} />
                        </motion.div>
                    </AnimatePresence>
                </div>
            </main>
        </div>
    );
};

export default Settings;