import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { Users } from "lucide-react";
import BASE_URL from "@/Pages/auth/baseURL";
import { setPresenceBatch } from "@/utils/presenceSlice";
import { resolveUserPresence } from "@/utils/presenceFormat";

// Lightweight 60s cache per teamId so navigating Team -> Projects -> Project -> Issues never spams API
const teamRosterCache = new Map();
const inflightRequests = new Map();
const CACHE_TTL_MS = 60 * 1000;

function fetchTeamRoster(teamId, dispatch) {
    const key = String(teamId);
    const cached = teamRosterCache.get(key);
    if (cached && cached.expiresAt > Date.now()) {
        return Promise.resolve(cached.members);
    }
    if (inflightRequests.has(key)) {
        return inflightRequests.get(key);
    }

    const req = axios
        .get(`${BASE_URL}/teams/${key}/capacity-heatmap`, { withCredentials: true })
        .then((res) => {
            const rows = res.data?.heatmapData || [];
            // Deduplicate strictly by unique userId so one user can never be counted twice
            const uniqueMap = new Map();
            rows.forEach((m) => {
                if (!m.developer?._id) return;
                const uid = String(m.developer._id);
                if (!uniqueMap.has(uid)) {
                    uniqueMap.set(uid, {
                        id: uid,
                        name: `${m.developer.firstName || ""} ${m.developer.lastName || ""}`.trim() || m.developer.email || "Member",
                        apiPresence: m.presence || null,
                        fallbackLastActive: m.capacity?.lastActivityAt || null,
                    });
                }
            });
            const members = Array.from(uniqueMap.values());

            const batch = {};
            members.forEach((m) => {
                if (m.apiPresence) batch[m.id] = m.apiPresence;
            });
            if (Object.keys(batch).length > 0) {
                dispatch(setPresenceBatch(batch));
            }

            teamRosterCache.set(key, { members, expiresAt: Date.now() + CACHE_TTL_MS });
            return members;
        })
        .catch(() => cached?.members || [])
        .finally(() => {
            inflightRequests.delete(key);
        });

    inflightRequests.set(key, req);
    return req;
}

const TeamPresenceBadge = ({ teamId, className = "", compact = false, floating = false }) => {
    const dispatch = useDispatch();
    const livePresenceMap = useSelector((store) => store?.presence?.byUserId || {});
    const validTeamId = teamId && teamId !== "null" && teamId !== "undefined" ? String(teamId) : null;
    const [members, setMembers] = useState(() => {
        if (!validTeamId) return [];
        return teamRosterCache.get(validTeamId)?.members || [];
    });

    useEffect(() => {
        if (!validTeamId) return undefined;
        let cancelled = false;
        fetchTeamRoster(validTeamId, dispatch).then((roster) => {
            if (!cancelled) setMembers(roster);
        });
        return () => {
            cancelled = true;
        };
    }, [validTeamId, dispatch]);

    const summary = useMemo(() => {
        if (members.length === 0) {
            return { online: 0, idle: 0, total: 0, onlineNames: [], idleNames: [] };
        }
        let online = 0;
        let idle = 0;
        const onlineNames = [];
        const idleNames = [];

        members.forEach((m) => {
            const resolved = resolveUserPresence(livePresenceMap[m.id], m.apiPresence, m.fallbackLastActive);
            if (resolved.status === "online") {
                online += 1;
                onlineNames.push(m.name);
            } else if (resolved.status === "idle") {
                idle += 1;
                idleNames.push(m.name);
            }
        });

        return { online, idle, total: members.length, onlineNames, idleNames };
    }, [members, livePresenceMap]);

    if (!validTeamId || summary.total === 0) return null;

    const tooltipParts = [];
    if (summary.onlineNames.length > 0) tooltipParts.push(`Active: ${summary.onlineNames.join(", ")}`);
    if (summary.idleNames.length > 0) tooltipParts.push(`Idle: ${summary.idleNames.join(", ")}`);
    if (tooltipParts.length === 0) tooltipParts.push("No team members currently active");
    const tooltip = tooltipParts.join(" · ");

    return (
        <span
            title={tooltip}
            aria-label={`${summary.online} of ${summary.total} team members active`}
            className={`inline-flex items-center gap-1.5 bg-[#0b0c0f] border border-[#0070F3]/30 ${
                compact ? "px-2.5 py-1 text-[10px]" : "pl-3 pr-3.5 py-1.5 text-[11px]"
            } ${
                floating
                    ? "fixed bottom-4 right-0 z-30 rounded-l-full rounded-r-none border-r-0 shadow-[-6px_4px_24px_rgba(0,0,0,0.65)]"
                    : "rounded-full"
            } font-mono font-semibold tabular-nums text-[#3291FF] shrink-0 select-none ${className}`}
        >
            <span
                aria-hidden="true"
                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    summary.online > 0
                        ? "bg-[#0070F3] animate-pulse"
                        : summary.idle > 0
                        ? "bg-[#0070F3]/45 border border-[#3291FF]/70"
                        : "bg-zinc-600"
                }`}
            />
            {compact ? (
                <span>
                    {summary.online}/{summary.total} live
                </span>
            ) : (
                <span className="inline-flex items-center gap-1">
                    <Users className="w-3 h-3 text-[#3291FF] shrink-0" strokeWidth={2} />
                    <span>
                        {summary.online} active
                    </span>
                    <span className="text-zinc-500 font-normal">
                        / {summary.total}
                    </span>
                    {summary.idle > 0 && (
                        <span className="text-zinc-400 font-normal hidden sm:inline">
                            · {summary.idle} idle
                        </span>
                    )}
                </span>
            )}
        </span>
    );
};

export default TeamPresenceBadge;
