const User = require("../../models/user");
const TeamMember = require("../../models/teamMember");
const Connections = require("../../models/connections");
const { getOnlineUsers, getSockets } = require("./OnlineUserManager");

// Presence state thresholds (single source of truth)
const IDLE_THRESHOLD_MS = 2 * 60 * 1000;      // 2 min with no interaction -> idle
const AWAY_GRACE_MS = 5 * 60 * 1000;          // 5 min post-disconnect/refresh grace -> idle
const DISCONNECT_GRACE_MS = 5 * 1000;         // 5s debounce before broadcasting offline (prevents refresh flicker)
const HTTP_TOUCH_DEBOUNCE_MS = 60 * 1000;     // Max 1 MongoDB write per user / min from HTTP traffic
const WS_DB_FLUSH_DEBOUNCE_MS = 45 * 1000;    // Max 1 MongoDB write per user / 45s from WS heartbeats
const AUDIENCE_CACHE_TTL_MS = 30 * 1000;      // 30s cache for teammates + accepted connections lookup
const SWEEP_INTERVAL_MS = 15 * 1000;          // 15s check for online -> idle transitions

// In-memory runtime state per normalized userId
const runtimeState = new Map();
// userId -> { status, lastActiveAt, lastSeenAt, lastDbWriteAt, lastBroadcastStatus, disconnectTimer }
const audienceCache = new Map();
// userId -> { ids: string[], expiresAt: number }

const normalizeId = (id) => (id ? String(id) : null);

function getOrCreateState(userId) {
    const id = normalizeId(userId);
    if (!id) return null;
    let state = runtimeState.get(id);
    if (!state) {
        state = {
            status: "offline",
            lastActiveAt: null,
            lastSeenAt: null,
            lastDbWriteAt: 0,
            lastBroadcastStatus: "offline",
            disconnectTimer: null,
        };
        runtimeState.set(id, state);
    }
    return state;
}

function getLatestTimestamp(...values) {
    let best = 0;
    for (const val of values) {
        if (!val) continue;
        const ts = val instanceof Date ? val.getTime() : new Date(val).getTime();
        if (!Number.isNaN(ts) && ts > best) best = ts;
    }
    return best > 0 ? best : null;
}

/**
 * Pure deterministic presence algorithm.
 * Returns "online" | "idle" | "offline".
 */
function resolvePresence({ hasSocket, isTabVisible = false, lastActiveAt = null, lastSeenAt = null, now = Date.now() }) {
    const latestActiveMs = getLatestTimestamp(lastActiveAt);
    const latestSeenMs = getLatestTimestamp(lastSeenAt, lastActiveAt);

    if (hasSocket) {
        const refMs = latestActiveMs ?? now;
        const silentFor = now - refMs;
        if (isTabVisible && silentFor < IDLE_THRESHOLD_MS) {
            return {
                status: "online",
                isOnline: true,
                lastActiveAt: latestActiveMs ? new Date(latestActiveMs).toISOString() : new Date(now).toISOString(),
                lastSeenAt: latestSeenMs ? new Date(latestSeenMs).toISOString() : new Date(now).toISOString(),
            };
        }
        return {
            status: "idle",
            isOnline: false,
            lastActiveAt: latestActiveMs ? new Date(latestActiveMs).toISOString() : null,
            lastSeenAt: latestSeenMs ? new Date(latestSeenMs).toISOString() : new Date(now).toISOString(),
        };
    }

    // No open socket: brief grace window prevents false offline during page reloads/sleep-wake
    if (latestActiveMs && now - latestActiveMs < AWAY_GRACE_MS) {
        return {
            status: "idle",
            isOnline: false,
            lastActiveAt: new Date(latestActiveMs).toISOString(),
            lastSeenAt: latestSeenMs ? new Date(latestSeenMs).toISOString() : new Date(latestActiveMs).toISOString(),
        };
    }

    return {
        status: "offline",
        isOnline: false,
        lastActiveAt: latestActiveMs ? new Date(latestActiveMs).toISOString() : null,
        lastSeenAt: latestSeenMs ? new Date(latestSeenMs).toISOString() : null,
    };
}

function getSocketVisibility(userId) {
    const sockets = getSockets(userId);
    if (!sockets || sockets.size === 0) return { hasSocket: false, isTabVisible: false };
    let isTabVisible = false;
    sockets.forEach((ws) => {
        if (ws.isVisible !== false) isTabVisible = true;
    });
    return { hasSocket: true, isTabVisible };
}

function persistUserTimestamps(userId, { lastActiveAt, lastSeenAt }, force = false) {
    const id = normalizeId(userId);
    if (!id) return;
    const state = getOrCreateState(id);
    const now = Date.now();
    const minGap = force ? 0 : WS_DB_FLUSH_DEBOUNCE_MS;
    if (!force && now - state.lastDbWriteAt < minGap) return;

    state.lastDbWriteAt = now;
    const update = {};
    if (lastActiveAt) update.lastActiveAt = new Date(lastActiveAt);
    if (lastSeenAt) update.lastSeenAt = new Date(lastSeenAt);
    if (Object.keys(update).length === 0) return;

    User.updateOne({ _id: id }, { $set: update }).catch((err) => {
        console.error("[PresenceService] DB persist failed:", err.message);
    });
}

async function getAudienceUserIds(userId) {
    const id = normalizeId(userId);
    if (!id) return [];

    const now = Date.now();
    const cached = audienceCache.get(id);
    if (cached && cached.expiresAt > now) {
        return cached.ids;
    }

    const recipients = new Set([id]);

    try {
        const [memberships, connDocs] = await Promise.all([
            TeamMember.find({ userId: id, status: "active" }).select("teamId").lean(),
            Connections.find({
                $or: [{ requesterId: id }, { receiverId: id }],
            })
                .select("requesterId receiverId")
                .lean(),
        ]);

        if (memberships.length > 0) {
            const teamIds = memberships.map((m) => m.teamId);
            const teammates = await TeamMember.find({
                teamId: { $in: teamIds },
                status: "active",
            })
                .select("userId")
                .lean();
            teammates.forEach((tm) => {
                if (tm.userId) recipients.add(String(tm.userId));
            });
        }

        connDocs.forEach((row) => {
            if (row.requesterId) recipients.add(String(row.requesterId));
            if (row.receiverId) recipients.add(String(row.receiverId));
        });
    } catch (err) {
        console.error("[PresenceService] Audience lookup failed:", err.message);
    }

    const ids = Array.from(recipients);
    audienceCache.set(id, { ids, expiresAt: now + AUDIENCE_CACHE_TTL_MS });
    return ids;
}

function sendJson(ws, payloadStr) {
    if (ws && ws.readyState === 1) {
        try {
            ws.send(payloadStr);
        } catch {
            // ignore broken pipe; close handler cleans up
        }
    }
}

async function broadcastPresence(userId, resolved) {
    const id = normalizeId(userId);
    if (!id) return;
    const state = getOrCreateState(id);
    state.status = resolved.status;
    state.lastBroadcastStatus = resolved.status;

    const payload = JSON.stringify({
        type: "presence_update",
        userId: id,
        status: resolved.status,
        isOnline: resolved.isOnline,
        lastActiveAt: resolved.lastActiveAt,
        lastSeenAt: resolved.lastSeenAt,
    });

    const audience = await getAudienceUserIds(id);
    for (const recipientId of audience) {
        const sockets = getSockets(recipientId);
        if (!sockets || sockets.size === 0) continue;
        sockets.forEach((ws) => sendJson(ws, payload));
    }
}

async function markConnected(userId, socket) {
    const id = normalizeId(userId);
    if (!id) return;
    const state = getOrCreateState(id);
    const now = Date.now();

    if (state.disconnectTimer) {
        clearTimeout(state.disconnectTimer);
        state.disconnectTimer = null;
    }

    socket.isVisible = true;
    socket.lastActivityAt = now;

    state.lastActiveAt = Math.max(state.lastActiveAt || 0, now);
    state.lastSeenAt = now;

    const prevStatus = state.lastBroadcastStatus;
    const resolved = resolvePresence({
        hasSocket: true,
        isTabVisible: true,
        lastActiveAt: state.lastActiveAt,
        lastSeenAt: state.lastSeenAt,
        now,
    });

    persistUserTimestamps(id, { lastActiveAt: state.lastActiveAt, lastSeenAt: state.lastSeenAt }, prevStatus === "offline");

    if (prevStatus !== resolved.status) {
        await broadcastPresence(id, resolved);
    }

    // Push immediate snapshot of network presence to the newly connected socket
    try {
        const networkIds = await getAudienceUserIds(id);
        const users = await User.find({ _id: { $in: networkIds } })
            .select("_id lastActiveAt lastSeenAt")
            .lean();
        const dbMap = new Map(users.map((u) => [String(u._id), u]));
        const snapshot = getPresenceForUsers(networkIds, dbMap);
        sendJson(
            socket,
            JSON.stringify({
                type: "presence_snapshot",
                presence: snapshot,
            })
        );
    } catch (err) {
        console.error("[PresenceService] Initial snapshot failed:", err.message);
    }
}

async function markActivity(userId, socket, { visible = true, active = true } = {}) {
    const id = normalizeId(userId);
    if (!id) return;
    const state = getOrCreateState(id);
    const now = Date.now();

    if (socket) {
        socket.isVisible = visible !== false;
        if (active !== false) socket.lastActivityAt = now;
    }

    if (active !== false && visible !== false) {
        state.lastActiveAt = now;
    }
    state.lastSeenAt = now;

    const { hasSocket, isTabVisible } = getSocketVisibility(id);
    const prevStatus = state.lastBroadcastStatus;
    const resolved = resolvePresence({
        hasSocket,
        isTabVisible,
        lastActiveAt: state.lastActiveAt,
        lastSeenAt: state.lastSeenAt,
        now,
    });

    persistUserTimestamps(id, {
        lastActiveAt: active !== false && visible !== false ? state.lastActiveAt : undefined,
        lastSeenAt: state.lastSeenAt,
    });

    if (prevStatus !== resolved.status) {
        await broadcastPresence(id, resolved);
    }
}

function markDisconnected(userId) {
    const id = normalizeId(userId);
    if (!id) return;
    const state = getOrCreateState(id);
    const now = Date.now();
    state.lastSeenAt = now;

    const { hasSocket, isTabVisible } = getSocketVisibility(id);
    if (hasSocket) {
        // User still has another tab open — re-evaluate visibility (e.g. closed active tab, left hidden tab)
        const resolved = resolvePresence({
            hasSocket: true,
            isTabVisible,
            lastActiveAt: state.lastActiveAt,
            lastSeenAt: state.lastSeenAt,
            now,
        });
        if (state.lastBroadcastStatus !== resolved.status) {
            broadcastPresence(id, resolved).catch(() => {});
        }
        return;
    }

    persistUserTimestamps(id, { lastActiveAt: state.lastActiveAt, lastSeenAt: now }, true);

    if (state.disconnectTimer) clearTimeout(state.disconnectTimer);
    state.disconnectTimer = setTimeout(() => {
        state.disconnectTimer = null;
        const recheck = getSocketVisibility(id);
        if (recheck.hasSocket) return;
        const resolved = resolvePresence({
            hasSocket: false,
            isTabVisible: false,
            lastActiveAt: state.lastActiveAt,
            lastSeenAt: state.lastSeenAt,
            now: Date.now(),
        });
        broadcastPresence(id, resolved).catch(() => {});
    }, DISCONNECT_GRACE_MS);
}

/**
 * HTTP fallback: marks user active whenever they hit an authenticated API endpoint.
 * Debounced per user so MongoDB sees at most 1 lightweight write per minute.
 */
function touchUserFromHttp(userId) {
    const id = normalizeId(userId);
    if (!id) return;
    const state = getOrCreateState(id);
    const now = Date.now();
    if (state.lastActiveAt && now - state.lastActiveAt < HTTP_TOUCH_DEBOUNCE_MS) {
        return;
    }
    state.lastActiveAt = now;
    state.lastSeenAt = now;

    if (now - state.lastDbWriteAt >= HTTP_TOUCH_DEBOUNCE_MS) {
        state.lastDbWriteAt = now;
        User.updateOne(
            { _id: id },
            { $set: { lastActiveAt: new Date(now), lastSeenAt: new Date(now) } }
        ).catch(() => {});
    }
}

/**
 * Computes fused presence for a batch of users combining:
 * live socket memory + MongoDB User.lastActiveAt/lastSeenAt + optional extra activity map (e.g. capacity/issues).
 */
function getPresenceForUsers(userIds = [], dbUsersMap = new Map(), extraActivityMap = new Map()) {
    const now = Date.now();
    const out = {};

    for (const rawId of userIds) {
        const id = normalizeId(rawId);
        if (!id) continue;
        const rt = runtimeState.get(id);
        const dbUser = dbUsersMap.get(id);
        const extraDate = extraActivityMap.get(id);
        const { hasSocket, isTabVisible } = getSocketVisibility(id);

        const bestActive = getLatestTimestamp(
            rt?.lastActiveAt,
            dbUser?.lastActiveAt,
            extraDate
        );
        const bestSeen = getLatestTimestamp(
            rt?.lastSeenAt,
            dbUser?.lastSeenAt,
            bestActive
        );

        out[id] = resolvePresence({
            hasSocket,
            isTabVisible,
            lastActiveAt: bestActive,
            lastSeenAt: bestSeen,
            now,
        });
    }

    return out;
}

function summarizePresence(presenceMap) {
    let onlineCount = 0;
    let idleCount = 0;
    let offlineCount = 0;
    for (const entry of Object.values(presenceMap || {})) {
        if (entry?.status === "online") onlineCount += 1;
        else if (entry?.status === "idle") idleCount += 1;
        else offlineCount += 1;
    }
    return {
        onlineCount,
        idleCount,
        offlineCount,
        totalMembers: onlineCount + idleCount + offlineCount,
    };
}

function startPresenceSweep() {
    return setInterval(() => {
        const now = Date.now();
        const onlineUsers = getOnlineUsers();
        onlineUsers.forEach((_, userId) => {
            const state = runtimeState.get(userId);
            if (!state) return;
            const { hasSocket, isTabVisible } = getSocketVisibility(userId);
            const resolved = resolvePresence({
                hasSocket,
                isTabVisible,
                lastActiveAt: state.lastActiveAt,
                lastSeenAt: state.lastSeenAt,
                now,
            });
            if (state.lastBroadcastStatus !== resolved.status) {
                broadcastPresence(userId, resolved).catch(() => {});
            }
        });
    }, SWEEP_INTERVAL_MS);
}

function invalidateAudienceCache(userId) {
    const id = normalizeId(userId);
    if (id) audienceCache.delete(id);
}

module.exports = {
    IDLE_THRESHOLD_MS,
    AWAY_GRACE_MS,
    resolvePresence,
    markConnected,
    markActivity,
    markDisconnected,
    touchUserFromHttp,
    getAudienceUserIds,
    getPresenceForUsers,
    summarizePresence,
    startPresenceSweep,
    invalidateAudienceCache,
};
