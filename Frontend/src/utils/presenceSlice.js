import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    byUserId: {},
};

const presenceSlice = createSlice({
    name: "presence",
    initialState,
    reducers: {
        setPresenceBatch: (state, action) => {
            const incoming = action.payload;
            if (!incoming || typeof incoming !== "object") return;
            Object.entries(incoming).forEach(([userId, record]) => {
                if (userId && record) {
                    state.byUserId[String(userId)] = record;
                }
            });
        },
        upsertPresence: (state, action) => {
            const record = action.payload;
            if (!record?.userId) return;
            state.byUserId[String(record.userId)] = {
                status: record.status || "offline",
                isOnline: Boolean(record.isOnline),
                lastActiveAt: record.lastActiveAt || null,
                lastSeenAt: record.lastSeenAt || null,
            };
        },
        clearPresence: (state) => {
            state.byUserId = {};
        },
    },
});

export const { setPresenceBatch, upsertPresence, clearPresence } = presenceSlice.actions;
export default presenceSlice.reducer;
