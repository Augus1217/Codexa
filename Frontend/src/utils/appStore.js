//Importing the configureStore from the redux !
import { configureStore } from "@reduxjs/toolkit";


import userReducer from "./userSlice";
import feedReducer from "./feedSlice";
import connectionReducer from "./connectionSlice";
import blocksReducer from "./blockedSlice";
import RequestedUser from "./requestedUserSlice";
import ReceivedRequests from "./receivedConnection";
import chatsReducer from "./chat-user-slice";
import messageReducer from "./messageSlice";
import goalReducer from "./goalSlice";
import projectReducer from "./projectSlice";
import presenceReducer from "./presenceSlice";

const appStore = configureStore({
    reducer: {
        user: userReducer,
        feed: feedReducer,
        connections: connectionReducer,
        blockedUsers: blocksReducer,
        requestedUser: RequestedUser,
        receivedConnection: ReceivedRequests,
        chats: chatsReducer,
        messages: messageReducer,
        goals: goalReducer,
        projects: projectReducer,
        presence: presenceReducer
    }
});

export default appStore;