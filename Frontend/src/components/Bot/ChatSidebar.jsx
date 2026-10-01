import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Plus,
    Search,
    MessageSquare,
    MoreHorizontal,
    Pin,
    Archive,
    Trash2,
    Edit2,
    Check,
    X,
    Folder,
    Sparkles,
    ChevronLeft,
    PanelLeftClose,
    PanelLeftOpen,
    MoreVertical,
    Settings,
} from "lucide-react";

import ShastraSettings from "./ShastraSettings";

/**
 * Helper: topic badge color coding
 */
const TOPIC_COLORS = {
    Resume: "bg-purple-400 border-white/30 text-purple-300",
    Interview: "bg-emerald-400 border-emerald-500/30 text-emerald-300",
    DevConnect: "bg-blue-400 border-blue-500/30 text-blue-300",
    ProjectManager: "bg-pink-400 border-pink-500/30 text-pink-300",
    DevToolkit: "bg-amber-400 border-amber-500/30 text-amber-300",
    General: "bg-zinc-400 border-zinc-500/30 text-theme-text-secondary",
};

/**
 * Grouping logic: categorizes conversations by recency and pinned status
 */
function groupConversations(conversations) {
    const groups = {
        Pinned: [],
        Today: [],
        Yesterday: [],
        "Previous 7 Days": [],
        "Previous 30 Days": [],
        Older: {}, // Mapped as { "Month YYYY": [] }
    };

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfYesterday = new Date(startOfToday.getTime() - 86400000);
    const startOf7Days = new Date(startOfToday.getTime() - 7 * 86400000);
    const startOf30Days = new Date(startOfToday.getTime() - 30 * 86400000);

    conversations.forEach((convo) => {
        if (convo.isPinned) {
            groups.Pinned.push(convo);
            return;
        }

        const updatedAt = new Date(convo.updatedAt || convo.createdAt || Date.now());

        if (updatedAt >= startOfToday) {
            groups.Today.push(convo);
        } else if (updatedAt >= startOfYesterday) {
            groups.Yesterday.push(convo);
        } else if (updatedAt >= startOf7Days) {
            groups["Previous 7 Days"].push(convo);
        } else if (updatedAt >= startOf30Days) {
            groups["Previous 30 Days"].push(convo);
        } else {
            const monthYear = updatedAt.toLocaleDateString("en-US", { month: "long", year: "numeric" });
            if (!groups.Older[monthYear]) groups.Older[monthYear] = [];
            groups.Older[monthYear].push(convo);
        }
    });

    return groups;
}

/**
 * Single conversation item row with hover kebab menu, inline rename, and inline delete confirmation
 */
const ConversationItem = ({
    convo,
    isActive,
    onSelect,
    onRename,
    onTogglePin,
    onArchive,
    onDelete,
    showArchived,
}) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isRenaming, setIsRenaming] = useState(false);
    const [renameText, setRenameText] = useState(convo.title || "New Chat");
    const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

    const handleRenameSubmit = (e) => {
        e?.stopPropagation();
        if (renameText.trim() && renameText !== convo.title) {
            onRename(convo._id, renameText.trim());
        }
        setIsRenaming(false);
    };

    const dotClass = TOPIC_COLORS[convo.topic] || TOPIC_COLORS.General;

    if (isConfirmingDelete) {
        return (
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center justify-between p-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 my-1"
                onClick={(e) => e.stopPropagation()}
            >
                <span className="font-semibold px-1">Delete this chat?</span>
                <div className="flex items-center gap-1">
                    <button
                        onClick={() => onDelete(convo._id)}
                        className="px-2 py-1 bg-rose-600 hover:bg-rose-500 text-theme-text-primary rounded-lg font-semibold transition-colors shadow"
                    >
                        Delete
                    </button>
                    <button
                        onClick={() => setIsConfirmingDelete(false)}
                        className="p-1 hover:bg-white/10 rounded-lg text-theme-text-muted"
                    >
                        <X className="w-3.5 h-3.5" />
                    </button>
                </div>
            </motion.div>
        );
    }

    if (isRenaming) {
        return (
            <div
                className="flex items-center gap-1.5 p-1.5 rounded-xl bg-white/[0.06] border border-white/40 my-1"
                onClick={(e) => e.stopPropagation()}
            >
                <input
                    type="text"
                    value={renameText}
                    onChange={(e) => setRenameText(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") handleRenameSubmit();
                        if (e.key === "Escape") setIsRenaming(false);
                    }}
                    className="min-w-0 flex-1 bg-transparent text-xs text-zinc-100 px-2 py-1 focus:outline-none font-medium"
                    autoFocus
                />
                <button
                    onClick={handleRenameSubmit}
                    className="p-1 text-emerald-400 hover:bg-emerald-500/20 rounded-lg transition-colors"
                >
                    <Check className="w-3.5 h-3.5" />
                </button>
                <button
                    onClick={() => setIsRenaming(false)}
                    className="p-1 text-theme-text-muted hover:bg-white/10 rounded-lg transition-colors"
                >
                    <X className="w-3.5 h-3.5" />
                </button>
            </div>
        );
    }

    return (
        <div
            onClick={() => onSelect(convo._id)}
            className={`group relative flex items-center gap-2.5 px-3 py-2.5 my-0.5 rounded-xl cursor-pointer transition-all duration-200 select-none ${isActive
                ? "bg-[#212121] text-theme-text-primary "
                : "bg-transparent border border-transparent text-theme-text-secondary hover:bg-white/[0.04] hover:text-zinc-100"
                }`}
        >
            <div className={`w-2 h-2 rounded-full flex-shrink-0 shadow-sm ${dotClass.split(" ")[0]}`} />
            <div className="chat-title-container text-xs sm:text-[13px] font-medium tracking-wide">
                <span className="chat-title-scroll">
                    {convo.title || "New Chat"}
                </span>
            </div>
            {convo.isPinned && (
                <Pin className="w-3 h-3 text-purple-400 flex-shrink-0 opacity-70 group-hover:opacity-0 transition-opacity duration-200" />
            )}

            {/* Hover Kebab & Direct Unarchive Trigger */}
            <div className="absolute right-2 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-200 flex items-center gap-1">
                {showArchived && (
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onArchive(convo._id, false);
                        }}
                        title="Unarchive chat back to Active"
                        className="p-1 rounded-lg bg-[#1a1a1e] hover:bg-blue-500/20 text-blue-400 hover:text-blue-300 transition-colors shadow-md border border-blue-500/30"
                    >
                        <Archive className="w-3.5 h-3.5" />
                    </button>
                )}
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        setIsMenuOpen(!isMenuOpen);
                    }}
                    className="p-1 rounded-lg bg-[#1a1a1e] hover:bg-white/15 text-theme-text-secondary transition-colors shadow-md border border-theme-border-primary/10"
                >
                    <MoreVertical className="w-3.5 h-3.5" />
                </button>
            </div>

            {/* Dropdown Options Menu */}
            <AnimatePresence>
                {isMenuOpen && (
                    <>
                        <div
                            className="fixed inset-0 z-40"
                            onClick={(e) => {
                                e.stopPropagation();
                                setIsMenuOpen(false);
                            }}
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: -4 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: -4 }}
                            transition={{ duration: 0.15 }}
                            className="absolute right-2 top-9 z-50 w-36 py-1 rounded-xl bg-[#1f1f25]/95 backdrop-blur-2xl border border-white/15 shadow-[0_10px_30px_rgba(0,0,0,0.7)] text-xs font-medium text-zinc-200 divide-y divide-white/5"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="py-0.5">
                                <button
                                    onClick={() => {
                                        setIsMenuOpen(false);
                                        setIsRenaming(true);
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-white/10 text-left transition-colors"
                                >
                                    <Edit2 className="w-3.5 h-3.5 text-purple-400" />
                                    <span>Rename</span>
                                </button>
                                <button
                                    onClick={() => {
                                        setIsMenuOpen(false);
                                        onTogglePin(convo._id, convo.isPinned);
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-white/10 text-left transition-colors"
                                >
                                    <Pin className="w-3.5 h-3.5 text-amber-400" />
                                    <span>{convo.isPinned ? "Unpin chat" : "Pin chat"}</span>
                                </button>
                                <button
                                    onClick={() => {
                                        setIsMenuOpen(false);
                                        onArchive(convo._id, !showArchived);
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-white/10 text-left transition-colors"
                                >
                                    <Archive className="w-3.5 h-3.5 text-blue-400" />
                                    <span>{showArchived ? "Unarchive chat" : "Archive chat"}</span>
                                </button>
                            </div>
                            <div className="py-0.5">
                                <button
                                    onClick={() => {
                                        setIsMenuOpen(false);
                                        setIsConfirmingDelete(true);
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-rose-500/20 text-rose-300 text-left transition-colors"
                                >
                                    <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                                    <span>Delete</span>
                                </button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};

/**
 * ChatSidebar
 *
 * Responsive left sidebar for Shastra AI with recency-grouped conversation threads, instant search,
 * and seamless kebab action menus.
 */
export default function ChatSidebar({
    conversations,
    activeId,
    searchQuery,
    setSearchQuery,
    onSelect,
    onNewChat,
    onRename,
    onTogglePin,
    onArchive,
    onDelete,
    showArchived,
    setShowArchived,
    isCollapsed,
    setIsCollapsed,
    isMobile,
}) {
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const grouped = useMemo(() => groupConversations(conversations), [conversations]);
    const hasConversations = conversations && conversations.length > 0;

    const groupOrder = ["Pinned", "Today", "Yesterday", "Previous 7 Days", "Previous 30 Days"];

    return (
        <div
            className={`${
                isMobile
                    ? `fixed inset-y-0 left-0 z-50 w-80 max-w-[85vw] shadow-[0_10px_40px_rgba(0,0,0,0.8)] transform transition-transform duration-300 ease-in-out ${
                          isCollapsed ? "-translate-x-full pointer-events-none" : "translate-x-0"
                      }`
                    : `relative flex-shrink-0 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                          isCollapsed ? "w-16" : "w-72"
                      }`
            } flex flex-col h-full bg-[#0d0d0f]/95 backdrop-blur-3xl border-r border-white/[0.08] ${isMobile ? 'z-50' : 'z-10'} overflow-hidden`}
        >
            {/* COLLAPSED CONTENT (Desktop only) */}
            {!isMobile && (
                <div
                    className={`absolute inset-0 flex flex-col items-center py-4 px-2 z-20 w-16 transition-opacity duration-200 ${
                        isCollapsed ? "opacity-100 delay-150" : "opacity-0 pointer-events-none"
                    }`}
                >
                    <button
                        onClick={() => setIsCollapsed(false)}
                        className="p-2.5 rounded-xl bg-white/[0.04] hover:bg-white/10 text-theme-text-secondary transition-colors mb-6 shadow-md cursor-pointer"
                        title="Open sidebar"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="1.3em" height="1.3em" viewBox="0 0 512 512">
                            <path fill="#fff" d="M365.1 21.31c-6.3-.03-12.4.5-16.9 1.4c-4.3.86-6.9 2.81-6.8 2.25c-5.4 9.07-11.1 24.96-12.3 38.47c-.7 6.95-.2 13.21 1.3 17.39c1.5 4.17 3.2 6.1 6.5 7.31c.3.1.4.18.5.25c0-.11.1-.28.4-.55c1.1-.97 3.2-4.03 5.3-8.1c4.1-8.15 7.5-19.78 16.1-28.18c9.2-8.93 21.6-12.1 30.4-16.15c4.4-2.02 7.7-4.15 9.1-5.64c.4-.5.6-.75.8-1.05c-6.2-3.54-19.3-6.95-31.7-7.33v-.02c-.9-.03-1.8-.04-2.7-.05m-27.7 67.07c-.1.18.1.14 0 0m72.3-44.28c-3.8 3.39-8.2 5.63-12.6 7.65c-10.4 4.81-21.4 8.86-25.3 12.69c-1.2 1.19-2.6 3.38-4.1 6.13c3.4 3.18 7.5 6.16 12 8.69c10.1 5.62 20.8 7.85 29.1 7.08c8.4-.63 13.6-3.77 16.2-8.32c2.5-4.55 2.3-10.69-1.6-18.1c-2.7-5.4-7.4-11.01-13.7-15.82m-50.3 43.19c0 .17-.1.33-.2.5c-2.4 4.82-5 9.59-9.4 13.51c-3.4 2.9-8.6 5-13.8 4.8c-7.4 10.2-16 20.9-26.7 32.2c21.9 9.6 38 18.5 57.8 31.9c7.1-27.8 16.3-48.5 25.9-67c-7.3-1.4-14.8-4.2-22-8.19c-4.2-2.3-8.1-4.9-11.6-7.72m-102 16.91c-24.1 1.1-35.8 11.4-42.4 23.5c-6.6 12-6.6 27-4.9 32c.5 1.8.3 1.3 1 1.4c.7.2 3 .2 6.2-1.3c6.4-3.1 15.3-11.3 20.8-23.5l4.1-9l8.5 4.9c7.4 4.2 17.9.6 22.8-5.5c.5-5.7-1.1-11.5-4.2-15.7c-3.2-4.3-7.3-6.7-11.1-6.8zm22.4 41.2c-8.3 5.9-19 8.3-29.4 5.7c-2.8 4.8-6 9.1-9.4 12.8c65.4 23.4 80.5 30.9 129.6 69.3c1.1 30.4 4 73.9 1 96.9c-2.4 18.3 17.7 12 18 .2c.4-18.3-3.1-37.9.7-54.7c.8 15.7 14.8 13.5 15.1.3l.7-43.6l6.8-6.3c-63.8-48.1-79.5-59.2-133.1-80.6m-8.3 48.8l-52.8 95.6l9.2 18.5l-22.5 5.4l-29.5 53.4l10 8.2l21.7-3.7l91.5-165.4c-8.1-4.1-16.9-7.8-27.6-12m43.5 20.7l-84.5 152.8l37.8-6.4l37.6-68.1l-1-24l17.8-6.3l17.1-30.9c-9.2-6.9-17.1-12.4-24.8-17.1m-193.1 131L21.17 402.1v15.6l98.63-13.5l23 48.4l-16.2 7.8l-17.4-36.6l-88.03 12V496H391.4l-5.9-10.8l-74-29.3l-55.4 21.7l-6.6-16.8l62-24.3l60.4 23.9l-.8-1.4l-82-82.9l-85.5 14.5l24.4 20.9l-11.8 13.6l-39.9-34.2z"></path>
                        </svg>
                    </button>
                    <button
                        onClick={onNewChat}
                        className="p-2.5 rounded-xl bg-white text-black hover:bg-zinc-200 transition-all duration-300 shadow-md cursor-pointer"
                        title="New Chat"
                    >
                        <Plus className="w-5 h-5" />
                    </button>
                </div>
            )}

            {/* EXPANDED CONTENT */}
            <div
                className={`absolute inset-y-0 left-0 w-72 flex flex-col transition-opacity duration-200 ${
                    !isMobile && isCollapsed ? "opacity-0 pointer-events-none" : "opacity-100 delay-150"
                }`}
            >
            {/* Header: Brand Tag & Collapse Toggle */}
            <div className="flex items-center justify-between p-4 pb-2">
                <div className="flex items-center gap-2">
                    <span className="font-bold text-xl text-zinc-100 tracking-wide font-poppins">
                        Shastra Ai
                    </span>
                </div>
                <button
                    onClick={() => setIsCollapsed(true)}
                    className="p-1.5 rounded-xl hover:bg-white/10 text-theme-text-muted hover:text-zinc-200 transition-colors border border-transparent hover:border-theme-border-primary/10 cursor-pointer"
                    title="Close sidebar"
                >
                    <PanelLeftClose className="w-4 h-4 text-theme-text-muted" />
                </button>
            </div>

            {/* New Chat Button */}
            <div className="px-4 py-2">
                <button
                    onClick={() => {
                        onNewChat();
                        if (isMobile) setIsCollapsed(true);
                    }}
                    className="flex items-center justify-start gap-2.5 w-full py-2.5 rounded-2xl text-theme-text-primary font-semibold text-xs sm:text-sm transition-all duration-300 cursor-pointer overflow-x-hidden"
                >
                    <div className="bg-[#212121] text-theme-text-primary rounded-full p-1.5">
                        <Plus className="w-4 h-4" />
                    </div>
                    <span>New Chat</span>
                </button>
            </div>

            {/* Search Box */}
            <div className="px-4 py-2">
                <div className="relative flex items-center w-full rounded-xl bg-[#16161a] border border-theme-border-primary/10 focus-within:border-white/50 transition-colors px-3 py-1.5 shadow-inner">
                    <Search className="w-3.5 h-3.5 text-theme-text-disabled mr-2 flex-shrink-0" />
                    <input
                        type="text"
                        placeholder="Search threads or text..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-transparent text-xs text-zinc-200 placeholder:text-zinc-600 focus:outline-none font-medium"
                    />
                    {searchQuery && (
                        <button onClick={() => setSearchQuery("")} className="p-0.5 text-theme-text-disabled hover:text-theme-text-secondary">
                            <X className="w-3 h-3" />
                        </button>
                    )}
                </div>
            </div>

            {/* Active vs Archived Toggle Selector */}
            <div className="px-3.5 py-1 flex items-center gap-1.5">
                <button
                    onClick={() => setShowArchived?.(false)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl text-[12px] font-semibold transition-all duration-200 cursor-pointer overflow-x-hidden ${!showArchived
                        ? "bg-white text-blue-200"
                        : "bg-[#212121] text-theme-text-muted hover:text-zinc-200 border border-white/[0.06] hover:bg-white/[0.06]"
                        }`}
                >
                    <MessageSquare className="w-3.5 h-3.5  flex-shrink-0" />
                    <span>Chats</span>
                </button>
                <button
                    onClick={() => setShowArchived?.(true)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl text-[12px] font-semibold transition-all duration-200 cursor-pointer overflow-x-hidden ${showArchived
                        ? "bg-white text-blue-200"
                        : "bg-[#212121] text-theme-text-muted hover:text-zinc-200 border border-white/[0.06] hover:bg-white/[0.06]"
                        }`}
                >
                    <Archive className="w-3.5 h-3.5  flex-shrink-0" />
                    <span>Archived</span>
                </button>
            </div>

            {/* Scrollable Conversation List Grouped by Recency */}
            <div className="flex-1 overflow-y-auto scrollbar-none px-3 py-2 space-y-4">
                {!hasConversations ? (
                    <div className="flex flex-col items-center justify-center h-48 px-4 text-center text-theme-text-disabled text-xs">
                        {showArchived ? (
                            <>
                                <Archive className="w-8 h-8 text-blue-400/60 mb-2" />
                                <p className="font-medium text-theme-text-secondary">No archived chats</p>
                                <p className="mt-1 text-[11px] text-theme-text-disabled">Chats you archive will appear here for easy restoration.</p>
                            </>
                        ) : (
                            <>
                                <MessageSquare className="w-8 h-8 text-zinc-700 mb-2 opacity-60" />
                                <p className="font-medium text-theme-text-muted">No chat history yet</p>
                                <p className="mt-1 text-[11px] text-zinc-600">Start a conversation with Shastra to save your insights here.</p>
                            </>
                        )}
                    </div>
                ) : (
                    <>
                        {groupOrder.map((groupName) => {
                            const items = grouped[groupName] || [];
                            if (items.length === 0) return null;
                            return (
                                <div key={groupName} className="space-y-1">
                                    <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-theme-text-disabled flex items-center gap-1.5">
                                        {groupName === "Pinned" && <Pin className="w-3 h-3 text-purple-400" />}
                                        <span>{groupName}</span>
                                    </div>
                                    <div className="space-y-0.5">
                                        {items.map((convo) => (
                                            <ConversationItem
                                                key={convo._id}
                                                convo={convo}
                                                isActive={convo._id === activeId}
                                                onSelect={(id) => {
                                                    onSelect(id);
                                                    if (isMobile) setIsCollapsed(true);
                                                }}
                                                onRename={onRename}
                                                onTogglePin={onTogglePin}
                                                onArchive={onArchive}
                                                onDelete={onDelete}
                                                showArchived={showArchived}
                                            />
                                        ))}
                                    </div>
                                </div>
                            );
                        })}

                        {/* Older Months */}
                        {Object.entries(grouped.Older || {}).map(([monthYear, items]) => {
                            if (!items || items.length === 0) return null;
                            return (
                                <div key={monthYear} className="space-y-1">
                                    <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-theme-text-disabled">
                                        <span>{monthYear}</span>
                                    </div>
                                    <div className="space-y-0.5">
                                        {items.map((convo) => (
                                            <ConversationItem
                                                key={convo._id}
                                                convo={convo}
                                                isActive={convo._id === activeId}
                                                onSelect={(id) => {
                                                    onSelect(id);
                                                    if (isMobile) setIsCollapsed(true);
                                                }}
                                                onRename={onRename}
                                                onTogglePin={onTogglePin}
                                                onArchive={onArchive}
                                                onDelete={onDelete}
                                                showArchived={showArchived}
                                            />
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </>
                )}
            </div>

            {/* Sidebar Footer: Settings Button */}
            <div className="p-3 border-t border-white/[0.08]">
                <button
                    onClick={() => setIsSettingsOpen(true)}
                    className="flex items-center gap-3 w-full p-2.5 rounded-xl hover:bg-white/[0.04] text-theme-text-muted hover:text-zinc-200 transition-colors"
                >
                    <Settings className="w-4 h-4 text-purple-400/80" />
                    <span className="text-sm font-medium tracking-wide">Settings</span>
                </button>
            </div>

            </div>

            {/* Settings Panel */}
            <ShastraSettings isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
        </div>
    );
}
