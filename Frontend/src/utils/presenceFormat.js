const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

function toTimestamp(value) {
    if (!value) return null;
    const ts = value instanceof Date ? value.getTime() : new Date(value).getTime();
    return Number.isNaN(ts) ? null : ts;
}

export function formatRelativeTime(timestamp, now = Date.now()) {
    const ts = toTimestamp(timestamp);
    if (!ts) return null;
    const diff = Math.max(0, now - ts);
    if (diff < MINUTE) return "just now";
    if (diff < HOUR) return `${Math.floor(diff / MINUTE)}m ago`;
    if (diff < DAY) return `${Math.floor(diff / HOUR)}h ago`;
    const days = Math.floor(diff / DAY);
    return `${days}d ago`;
}

/**
 * Merges live Redux presence with API fallback record cleanly.
 */
export function resolveUserPresence(liveRecord, apiRecord, fallbackLastActive = null) {
    const source = liveRecord || apiRecord;
    const lastActiveTs = Math.max(
        toTimestamp(liveRecord?.lastActiveAt) || 0,
        toTimestamp(apiRecord?.lastActiveAt) || 0,
        toTimestamp(fallbackLastActive) || 0
    );
    const lastSeenTs = Math.max(
        toTimestamp(liveRecord?.lastSeenAt) || 0,
        toTimestamp(apiRecord?.lastSeenAt) || 0,
        lastActiveTs
    );

    const status = source?.status || (source?.isOnline ? "online" : "offline");
    return {
        status,
        isOnline: status === "online",
        lastActiveAt: lastActiveTs > 0 ? new Date(lastActiveTs).toISOString() : null,
        lastSeenAt: lastSeenTs > 0 ? new Date(lastSeenTs).toISOString() : null,
    };
}

export function computeDisplayPresence(record, now = Date.now()) {
    const status = record?.status || "offline";
    const relActive = formatRelativeTime(record?.lastActiveAt || record?.lastSeenAt, now);

    if (status === "online") {
        return {
            status: "online",
            isLive: true,
            label: "Active now",
            shortLabel: "Active",
            dotClass: "bg-[#0070F3]",
            ringClass: "border-[#0070F3]",
            textClass: "text-[#3291FF]",
            badgeBgClass: "bg-[#0070F3]/15 text-[#3291FF]",
        };
    }

    if (status === "idle") {
        return {
            status: "idle",
            isLive: false,
            label: relActive && relActive !== "just now" ? `Idle · ${relActive}` : "Idle",
            shortLabel: "Idle",
            dotClass: "bg-[#0070F3]/40 border border-[#3291FF]/70",
            ringClass: "border-[#3291FF]/50",
            textClass: "text-zinc-300",
            badgeBgClass: "bg-white/[0.06] text-zinc-300",
        };
    }

    return {
        status: "offline",
        isLive: false,
        label: relActive ? `Last seen ${relActive}` : "No activity yet",
        shortLabel: relActive || "Offline",
        dotClass: "bg-zinc-600",
        ringClass: "border-zinc-600",
        textClass: "text-zinc-500",
        badgeBgClass: "bg-white/[0.05] text-zinc-400",
    };
}
