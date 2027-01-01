import { useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import axios from "axios";
import { receiveMessage } from "../../src/utils/messageSlice";
import { updateConversation } from "@/utils/chat-user-slice";
import { setPresenceBatch, upsertPresence } from "@/utils/presenceSlice";
import BASE_URL from "../Pages/auth/baseURL";
import { SocketContext } from "./SocketContext";

const IDLE_THRESHOLD_MS = 2 * 60 * 1000;
const ACTIVITY_THROTTLE_MS = 15 * 1000;
const HEARTBEAT_INTERVAL_MS = 25 * 1000;
const MAX_RECONNECT_MS = 15 * 1000;

export const SocketProvider = ({ children }) => {
    const dispatch = useDispatch();
    const socketRef = useRef(null);
    const lastInteractionRef = useRef(Date.now());
    const lastSentActivityRef = useRef(0);
    const lastSentStateRef = useRef(null);

    useEffect(() => {
        let isUnmounted = false;
        let reconnectAttempt = 0;
        let reconnectTimer = null;
        let heartbeatTimer = null;

        const wsUrl = BASE_URL.replace(/^http/, "ws") + "/";

        const fetchPresenceSnapshot = () => {
            axios
                .get(`${BASE_URL}/presence/snapshot`, { withCredentials: true })
                .then((res) => {
                    if (!isUnmounted && res.data?.presence) {
                        dispatch(setPresenceBatch(res.data.presence));
                    }
                })
                .catch(() => {
                    // non-fatal; WebSocket snapshot will populate when ready
                });
        };

        const sendPresence = (force = false) => {
            const ws = socketRef.current;
            if (!ws || ws.readyState !== WebSocket.OPEN) return;

            const now = Date.now();
            const visible = typeof document !== "undefined" ? !document.hidden : true;
            const isRecentlyActive = now - lastInteractionRef.current < IDLE_THRESHOLD_MS;
            const state = visible && isRecentlyActive ? "active" : "idle";

            const stateChanged = state !== lastSentStateRef.current;
            if (!force && !stateChanged && now - lastSentActivityRef.current < ACTIVITY_THROTTLE_MS) {
                return;
            }

            lastSentActivityRef.current = now;
            lastSentStateRef.current = state;
            try {
                ws.send(
                    JSON.stringify({
                        does: "presence_activity",
                        visible,
                        state,
                    })
                );
            } catch {
                // ignore transient send failures
            }
        };

        const handleUserInteraction = () => {
            lastInteractionRef.current = Date.now();
            sendPresence(false);
        };

        const handleVisibilityChange = () => {
            if (!document.hidden) {
                lastInteractionRef.current = Date.now();
            }
            sendPresence(true);
        };

        const handleMessage = (event) => {
            try {
                const payload = JSON.parse(event.data);

                if (payload?.type === "presence_snapshot" && payload.presence) {
                    dispatch(setPresenceBatch(payload.presence));
                    return;
                }

                if (payload?.type === "presence_update" && payload.userId) {
                    dispatch(upsertPresence(payload));
                    return;
                }

                if (payload?.type === "message") {
                    dispatch(receiveMessage(payload));
                    if (payload.localChatKey && payload.conversation) {
                        dispatch(
                            updateConversation({
                                localChatKey: payload.localChatKey,
                                conversation: payload.conversation,
                            })
                        );
                    }
                }
            } catch (error) {
                console.error("❌ FAILED TO PROCESS WS MESSAGE:", error);
            }
        };

        const connect = () => {
            if (isUnmounted) return;
            const ws = new WebSocket(wsUrl);
            socketRef.current = ws;

            ws.onopen = () => {
                reconnectAttempt = 0;
                lastSentStateRef.current = null;
                lastInteractionRef.current = Date.now();
                sendPresence(true);
                fetchPresenceSnapshot();
            };

            ws.addEventListener("message", handleMessage);

            ws.onclose = () => {
                ws.removeEventListener("message", handleMessage);
                if (isUnmounted) return;
                const delay = Math.min(MAX_RECONNECT_MS, 1000 * 2 ** reconnectAttempt);
                reconnectAttempt += 1;
                reconnectTimer = window.setTimeout(connect, delay);
            };

            ws.onerror = () => {
                // close handler manages backoff reconnect
            };
        };

        connect();

        const interactionEvents = ["pointerdown", "keydown", "input", "scroll", "wheel", "touchstart", "mousemove"];
        interactionEvents.forEach((evt) => {
            window.addEventListener(evt, handleUserInteraction, { passive: true });
        });
        document.addEventListener("visibilitychange", handleVisibilityChange);
        window.addEventListener("focus", handleVisibilityChange);

        heartbeatTimer = window.setInterval(() => sendPresence(true), HEARTBEAT_INTERVAL_MS);

        return () => {
            isUnmounted = true;
            if (reconnectTimer) window.clearTimeout(reconnectTimer);
            if (heartbeatTimer) window.clearInterval(heartbeatTimer);
            interactionEvents.forEach((evt) => {
                window.removeEventListener(evt, handleUserInteraction);
            });
            document.removeEventListener("visibilitychange", handleVisibilityChange);
            window.removeEventListener("focus", handleVisibilityChange);
            if (socketRef.current) {
                socketRef.current.removeEventListener("message", handleMessage);
                socketRef.current.close();
            }
        };
    }, [dispatch]);

    return (
        <SocketContext.Provider value={socketRef}>
            {children}
        </SocketContext.Provider>
    );
};
