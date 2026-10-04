import React, { useCallback, useEffect, useRef, useState } from "react";

import { useSocket } from "../../socket/SocketContext";
import {

    MoreVertical,
    Smile,
    Paperclip,


} from "lucide-react";
import ClipTab from "./ClipTab";
import MessageArea from "./MessageArea";
import EmojiTab from "./EmojiTab";
import axios from "axios";
import BASE_URL from "../auth/baseURL";
import { useDispatch, useSelector } from "react-redux";
import { addMessage, updateAttachmentProgress } from "@/utils/messageSlice";
import ForwardTab from './ForwardTab';
import { useTeamChat } from './TeamChatContext';
import DeleteConfirmModal from '../PROJECT-MANAGER/DeleteConfirmModal';
import AttachmentMenu from './Attachments/AttachmentMenu';
import AttachmentTray from './Attachments/AttachmentTray';
import PreSendMediaModal from './Attachments/PreSendMediaModal';


const useLongPress = (callback, ms = 500, setClassLongPress) => {
    const [isHolding, setIsHolding] = useState(false);
    const timeoutRef = useRef(null);

    const start = useCallback((event) => {
        // Prevent default behavior to stop accidental scrolling/zooming on mobile
        if (event.cancelable) event.preventDefault();

        setIsHolding(true);
        timeoutRef.current = setTimeout(() => {
            callback(event);
        }, ms);
    }, [callback, ms]);

    const stop = useCallback(() => {
        setIsHolding(false);
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
    }, []);

    return {
        onPointerDown: start,
        onPointerUp: () => { stop(); setClassLongPress("") },
        onPointerLeave: () => { stop(); setClassLongPress("") },
        className: isHolding ? "holding" : "" // Optional: utility to help with styling
    };
};



const ChatArea = ({ setNewConvoFinded, newConvoFinded, subLoading, forwardTabOpen, setForwardTabOpen, selectedChatUser, setSelectedChatUser, addToast, setlastMsgStatus, lastMsgStatus }) => {
    const dispatch = useDispatch()
    const user = useSelector(state => state?.user?.user?.DATA);
    const conversationMappings = useSelector(state => state?.messages?.conversationMappings || {});
    const { activeTeamId, activeConversationId, teamWorkspace } = useTeamChat();

    const getActiveIssueName = () => {
        if (!teamWorkspace || !teamWorkspace.projects) return 'issue-thread';
        for (const project of teamWorkspace.projects) {
            const issue = project.issues?.find(i => i.conversationId === activeConversationId);
            if (issue) return issue.title;
        }
        return 'issue-thread';
    };

    useEffect(() => {
        if (selectedChatUser?.convoId && conversationMappings[selectedChatUser.convoId]) {
            setSelectedChatUser(prev => ({
                ...prev,
                convoId: conversationMappings[prev.convoId]
            }));
        }
    }, [conversationMappings, selectedChatUser?.convoId, setSelectedChatUser]);

    const socketRef = useSocket();
    const [clipTab, setClipTab] = useState(false)
    const [emojiTab, setEmojiTab] = useState(false)
    const [classLongPress, setClassLongPress] = useState("");
    const [message, setMessage] = useState("")
    
    // ATTACHMENT STATES
    const [attachmentMenuOpen, setAttachmentMenuOpen] = useState(false);
    const [pendingFiles, setPendingFiles] = useState([]);
    const [preSendMediaFiles, setPreSendMediaFiles] = useState([]);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef(null);

    const handleLongPress = () => {
        if (switcher === "mic") {
            setClassLongPress("bg-red-500");

        }
        if (switcher === "vnote") {
            setClassLongPress("bg-blue-500");

        }

    };

    const [replyHandeler, setReplyHandeler] = useState({
        isOpen: false,
        msg: null,
        senderId: null,
        name: ""
    })

    // Instantiate hook with custom action and time window
    const longPressEvents = useLongPress(handleLongPress, 600, setClassLongPress);

    const [switcher, setSwitcher] = useState("mic");

    const [messageTab, setMessageTab] = useState({
        isOpen: false,
        idx: null,
        x: 0,
        y: 0,
        setMsg: ""
    });

    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    const handleClearSavedMessages = async () => {
        try {
            const res = await axios.delete(BASE_URL + "/saved-messages/clear", { withCredentials: true });
            if (res.data.success) {
                dispatch({ type: 'messages/clearConversation', payload: selectedChatUser.info._id });
                if (addToast) addToast({ type: "success", title: "Cleared", message: "Saved messages cleared" });
            }
        } catch (err) {
            console.error(err);
        }
        setShowDeleteConfirm(false);
    };


    // ATTACHMENT HANDLERS
    const handleAddFiles = (files) => {
        const newFiles = Array.from(files).map(file => ({
            id: crypto.randomUUID(),
            file,
            previewUrl: file.type.startsWith('image/') || file.type.startsWith('video/') ? URL.createObjectURL(file) : null,
            status: 'PENDING',
            progress: 0
        }));

        if (newFiles.length > 0) {
            setPreSendMediaFiles(prev => [...prev, ...newFiles]);
        }
        setAttachmentMenuOpen(false);
    };

    const handleRemoveFile = (id) => {
        setPendingFiles(prev => prev.filter(f => f.id !== id));
    };

    const handleSelectAttachmentType = (type) => {
        if (!fileInputRef.current) return;
        let accept = "*/*";
        if (type === 'media') accept = "image/*,video/*";
        if (type === 'document') accept = ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,text/plain";
        if (type === 'code') accept = ".js,.py,.html,.css,.json,.c,.cpp,.java,.ts";
        
        fileInputRef.current.setAttribute("accept", accept);
        fileInputRef.current.click();
    };

    const handlePaste = (e) => {
        if (e.clipboardData && e.clipboardData.files.length > 0) {
            e.preventDefault();
            handleAddFiles(e.clipboardData.files);
        }
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            handleAddFiles(e.dataTransfer.files);
        }
    };

    // Direct Background Upload (no state mutation)
    const uploadFilesDirectly = async (filesToUpload, convoId, clientMessageId) => {
        if (filesToUpload.length === 0) return [];
        
        const uploadedIds = [];
        for (let i = 0; i < filesToUpload.length; i++) {
            const fileObj = filesToUpload[i];
            
            try {
                const formData = new FormData();
                formData.append("file", fileObj.file);
                formData.append("conversationId", convoId);

                const res = await axios.post(BASE_URL + "/attachments/upload", formData, {
                    withCredentials: true,
                    headers: { 'Content-Type': 'multipart/form-data' },
                    onUploadProgress: (progressEvent) => {
                        const { loaded, total } = progressEvent;
                        dispatch(updateAttachmentProgress({
                            conversation_id: convoId,
                            message_id: clientMessageId,
                            attachment_id: fileObj.id,
                            loaded,
                            total
                        }));
                    }
                });

                if (res.data.success) {
                    uploadedIds.push(res.data.attachment._id);
                    // Explicitly set 100% only upon server success
                    dispatch(updateAttachmentProgress({
                        conversation_id: convoId,
                        message_id: clientMessageId,
                        attachment_id: fileObj.id,
                        loaded: fileObj.file.size,
                        total: fileObj.file.size,
                        uploadStatus: 'UPLOADED'
                    }));
                }
            } catch (err) {
                console.error("Upload failed", err);
            }
        }
        return uploadedIds;
    };

    const handelSend = async (selectedChatUser, messageText, messageType, isReply, filesOverride = null) => {
        const currentFiles = filesOverride !== null ? filesOverride : [...pendingFiles];
        if (!messageText.trim() && currentFiles.length === 0) return;

        const currentMessageText = messageText;

        // 1. Immediately clear input so user can keep typing
        setMessage("");
        setPendingFiles([]);
        setAttachmentMenuOpen(false);
        setReplyHandeler({
            isOpen: false,
            msg: null,
            senderId: null,
            name: ""
        });

        try {
            const clientMessageId = crypto.randomUUID();
            const conversationKey = activeTeamId ? activeConversationId : (selectedChatUser?.convoId || `temp_${selectedChatUser?.id}`);
            
            // 2. Mock Attachments for Optimistic UI
            const mockAttachmentsForOptimistic = currentFiles.map(f => ({
                _id: f.id,
                mimeType: f.file.type,
                originalName: f.file.name,
                size: f.file.size,
                storageUrl: f.previewUrl,
                uploadStatus: 'UPLOADING'
            }));

            // 3. Dispatch Optimistic Message IMMEDIATELY
            const tempMessage = {
                _id: clientMessageId,
                clientMessageId,
                message: currentMessageText,
                conversation_id: conversationKey,
                sender_id: user._id,
                content: currentMessageText,
                updatedAt: new Date().toISOString(),
                status: "sending",
                isTemporary: true,
                does: messageType,
                replyTo: isReply
                    ? {
                        userId: messageTab.setMsg?.sender_id,
                        content: messageTab.setMsg?.content
                    }
                    : null,
                attachments: mockAttachmentsForOptimistic
            };

            dispatch(addMessage(tempMessage));

            // 4. Background Upload
            let uploadedAttachmentIds = [];
            if (currentFiles.length > 0) {
                uploadedAttachmentIds = await uploadFilesDirectly(currentFiles, conversationKey, clientMessageId);
                
                // If any file failed to upload, abort sending the message
                if (uploadedAttachmentIds.length !== currentFiles.length) {
                    dispatch({ type: 'messages/removeMessage', payload: { conversation_id: conversationKey, _id: clientMessageId } });
                    if (addToast) addToast({ type: "error", title: "Upload Failed", message: "One or more files failed to upload." });
                    return;
                }
            }


            let payload = {}
            if (activeTeamId) {
                payload = {
                    clientMessageId,
                    message: currentMessageText,
                    type: "group",
                    conversationId: activeConversationId,
                    content: currentMessageText,
                    replyTo: isReply ? {
                        userId: messageTab.setMsg?.sender_id,
                        content: messageTab.setMsg?.content
                    } : null,
                    does: messageType,
                    messageType: "text",
                    attachments: uploadedAttachmentIds
                }
            } else if (!selectedChatUser.isNew) {
                payload = {
                    clientMessageId,
                    message: currentMessageText,
                    type: "private",
                    conversationId: selectedChatUser.convoId,
                    content: currentMessageText,
                    members: [selectedChatUser.id, user._id],
                    replyTo: isReply ? {
                        userId: messageTab.setMsg?.sender_id,
                        content: messageTab.setMsg?.content
                    } : null,
                    does: messageType,
                    messageType: "text",
                    attachments: uploadedAttachmentIds
                }
            } else {
                setSelectedChatUser(prev => ({
                    ...prev,
                    convoId: conversationKey,
                }));

                payload = {
                    // conversationId: selectedChatUser.convoId,
                    clientMessageId,
                    localChatKey: conversationKey,
                    message: currentMessageText,
                    type: "private",
                    members: [selectedChatUser.id, user._id],
                    content: currentMessageText,
                    does: messageType,
                    messageType: "text",
                    attachments: uploadedAttachmentIds
                }
            }

            console.log(payload)



            const str = JSON.stringify(payload);


            if (socketRef.current?.readyState === WebSocket.OPEN) {
                socketRef.current.send(str);
            }

            if (payload.localChatKey) {
                console.log("newConvoFinded", payload)
                setNewConvoFinded({
                    isNew: true,
                    payload: payload
                })
            }
            setSelectedChatUser({
                ...selectedChatUser,
                isNew: false,

            })
        } catch (err) {
            addToast({
                type: "error",
                title: "Error",
                message:
                    err?.response?.data?.message ||
                    err?.message ||
                    "Something went wrong"
            });

            console.log(err?.response?.data?.message ||
                err?.message ||
                "Something went wrong")
        }
    }
    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            const currentText = e.target.value.trim();
            if (currentText || pendingFiles.length > 0) {
                handelSend(selectedChatUser, currentText, "message", replyHandeler.isOpen);
            }
        }
    };




    return (
        <div 
            className=" flex h-full w-full flex-col overflow-hidden rounded-2xl bg-transparent relative"
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onPaste={handlePaste}
        >
            {isDragging && (
                <div className="absolute inset-0 z-50 bg-blue-500/10 border-2 border-dashed border-blue-500 rounded-2xl flex items-center justify-center backdrop-blur-sm pointer-events-none transition-all">
                    <div className="bg-blue-500/20 text-blue-400 px-6 py-3 rounded-full font-bold uppercase tracking-widest text-sm flex items-center gap-3 shadow-xl">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.2 15c.7-1.2 1-2.5.7-3.9-.6-2-2.4-3.5-4.4-3.5h-1.2c-.7-3-3.2-5.2-6.2-5.6-3-.3-5.9 1.3-7.3 4-1.2 2.5-1 6.5.5 8.8m8.7-1.6V21"/><path d="M16 16l-4-4-4 4"/></svg>
                        Drop files to attach
                    </div>
                </div>
            )}
            
            <input 
                type="file"
                multiple
                ref={fileInputRef}
                className="hidden"
                onChange={(e) => {
                    if (e.target.files && e.target.files.length > 0) {
                        handleAddFiles(e.target.files);
                    }
                    e.target.value = null; // reset
                }}
            />

            {preSendMediaFiles.length > 0 && (
                <PreSendMediaModal
                    files={preSendMediaFiles}
                    onClose={() => setPreSendMediaFiles([])}
                    onSend={(caption, finalFiles) => {
                        setPreSendMediaFiles([]);
                        handelSend(selectedChatUser, caption || "", "message", replyHandeler.isOpen, finalFiles);
                    }}
                />
            )}

            {/* Header / Breadcrumb (only in team mode or saved messages) */}
            {(activeTeamId && teamWorkspace) || selectedChatUser?.info?.type === "saved_messages" ? (
                <div className="h-[53px] px-6 border-b border-white/5 flex items-center justify-between bg-[#0a0a0a] shrink-0 text-theme-text-primary select-none relative">
                    {activeTeamId && teamWorkspace ? (
                        <div className="flex items-center">
                            <span className="text-xs text-theme-text-disabled font-medium uppercase tracking-wider">
                                {teamWorkspace.team?.name}
                            </span>
                            <span className="mx-2.5 text-zinc-700">/</span>
                            <span className="text-xs font-bold text-theme-text-primary uppercase tracking-widest font-mono">
                                {activeConversationId === teamWorkspace.generalConversationId
                                    ? 'general-chat'
                                    : getActiveIssueName()
                                }
                            </span>
                        </div>
                    ) : (
                        <div className="flex items-center">
                            <svg xmlns="http://www.w3.org/2000/svg" width="1.4em" height="1.4em" viewBox="0 0 24 24" fill="none" stroke="#edebebff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" /></svg>
                            <span className="text-sm font-bold text-theme-text-primary uppercase tracking-widest font-mono">
                                Saved Messages
                            </span>
                        </div>
                    )}

                    {selectedChatUser?.info?.type === "saved_messages" && (
                        <div className="relative group cursor-pointer p-2">
                            <MoreVertical size={18} className="text-theme-text-muted hover:text-theme-text-primary transition-colors" />
                            <div className="absolute right-0 top-full mt-1 hidden group-hover:flex flex-col bg-[#212121] rounded-xl shadow-xl overflow-hidden z-50 w-48 border border-theme-border-primary/10">
                                <button
                                    onClick={() => setShowDeleteConfirm(true)}
                                    className="px-4 py-3 text-sm text-red-500 hover:bg-theme-border-primary/5 text-left flex items-center gap-2"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"><path fill="currentColor" d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6zM19 4h-3.5l-1-1h-5l-1 1H5v2h14z"></path></svg>
                                    Clear all messages
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            ) : null}

            {clipTab &&

                <div onClick={() => setClipTab(false)} className="absolute z-30 inset-0 w-full h-full bg-transparent">
                    <ClipTab replyHandeler={replyHandeler} />
                </div>


            }
            {forwardTabOpen &&
                <>

                    <ForwardTab setForwardTabOpen={setForwardTabOpen} />

                </>

            }



            {emojiTab &&
                <>


                    <div onClick={() => setEmojiTab(false)} className="absolute z-30 inset-0 w-full h-full bg-transparent" />
                    <EmojiTab setEmojiTab={setEmojiTab} setText={setMessage} replyHandeler={replyHandeler} />

                </>

            }

            {/* Messages */}

            <div className="flex-1 overflow-y-auto scrollbar-none px-0.5  md:px-4">
                <MessageArea newConvoFinded={newConvoFinded} subLoading={subLoading} forwardTabOpen={forwardTabOpen} setForwardTabOpen={setForwardTabOpen} setSelectedChatUser={setSelectedChatUser} selectedChatUser={selectedChatUser} setReplyHandeler={setReplyHandeler} replyHandeler={replyHandeler} setlastMsgStatus={setlastMsgStatus} lastMsgStatus={lastMsgStatus} messageTab={messageTab} setMessageTab={setMessageTab} handelSend={handelSend} />

            </div>

            {/* Input */}
            <div className="w-full flex flex-col px-2 sm:px-4 relative mt-2">
                <AttachmentTray pendingFiles={pendingFiles} onRemoveFile={handleRemoveFile} />
                
                <div className="flex gap-2 items-center w-full">
                    <div className="relative cursor-pointer" >
                        <span>
                            <div 
                                className={`p-2 sm:p-2.5 rounded-full transition-colors ${attachmentMenuOpen ? 'bg-white/20' : 'bg-[#212121] hover:bg-white/10'}`} 
                                onClick={() => setAttachmentMenuOpen(!attachmentMenuOpen)}
                            >
                                <Paperclip />
                            </div>
                        </span>
                        <AttachmentMenu 
                            isOpen={attachmentMenuOpen} 
                            onClose={() => setAttachmentMenuOpen(false)} 
                            onSelectType={handleSelectAttachmentType} 
                        />
                    </div>



                <div className={`${replyHandeler.isOpen ? "bg-blue-300" : ""} w-full  rounded-xl flex-col flex gap-1  p-1`}>

                    {replyHandeler.isOpen && (
                        <div className="flex items-stretch gap-3 bg-[#212121] px-4 py-3 rounded-t-xl border-b border-theme-border-primary/10">
                            <div className="w-[3px] rounded-full bg-blue-500 shrink-0"></div>

                            <div className="flex flex-col flex-1 overflow-hidden">
                                <span className="text-sm text-blue-400">
                                    Replying to{" "}
                                    <span className="font-semibold text-theme-text-primary truncate max-w-[180px] block">
                                        {replyHandeler?.senderId === user?._id ? "You" : replyHandeler?.name}
                                    </span>
                                </span>
                                <p className="text-sm text-theme-text-primary/70 line-clamp-1 break-words">
                                    {replyHandeler?.msg}
                                </p>
                            </div>


                            <div
                                onClick={() => {
                                    setReplyHandeler({
                                        isOpen: false,
                                        msg: null,
                                        senderId: null,
                                    });
                                }}
                                className="flex items-center justify-center shrink-0 cursor-pointer text-theme-text-primary/50 hover:text-theme-text-primary transition-colors duration-200"
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width={20}
                                    height={20}
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        fill="currentColor"
                                        d="M19 6.41L17.59 5L12 10.59L6.41 5L5 6.41L10.59 12L5 17.59L6.41 19L12 13.41L17.59 19L19 17.59L13.41 12L19 6.41z"
                                    />
                                </svg>
                            </div>
                        </div>
                    )}

                    <div className={`flex items-center gap-2 sm:gap-3 ${replyHandeler.isOpen ? "rounded-b-xl" : "rounded-xl"} bg-[#212121] p-2 sm:p-2.5`}>




                        <textarea
                            onKeyDown={handleKeyDown}
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Write a message..."
                            className="flex-1 text-base sm:text-lg md:text-xl bg-transparent outline-none resize-none min-h-[24px] max-h-32 overflow-y-auto scrollbar-none pt-1"
                            rows={1}
                        />







                        <div className="cursor-pointer" onClick={() => setEmojiTab(true)} >
                            <Smile
                                className="w-5 h-5 sm:w-6 sm:h-6"
                            />
                        </div>


                    </div>




                </div>

                {message.trim() || pendingFiles.length > 0 ? (
                    <div 
                        onClick={() => {
                            const currentText = message.trim();
                            if (currentText || pendingFiles.length > 0) {
                                handelSend(selectedChatUser, currentText, "message", replyHandeler.isOpen);
                            }
                        }} 
                        className="px-6 py-2.5 sm:py-3 rounded-2xl cursor-pointer bg-white/20 hover:bg-white text-theme-text-primary hover:text-black transition-colors duration-200 border border-white/20 flex items-center justify-center shrink-0"
                    >
                        <span className="font-semibold text-sm sm:text-base mr-2">Send</span>
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 sm:w-5 sm:h-5" viewBox="0 0 24 24">
                            <path fill="currentColor" d="M21.864 3.549L15.41 21.417a1.55 1.55 0 0 1-1.41.903a1.54 1.54 0 0 1-1.394-.874l-2.88-5.759zM20.45 2.135L8.311 14.273l-5.728-2.864A1.55 1.55 0 0 1 1.68 10c0-.606.353-1.157.981-1.44z"></path>
                        </svg>
                    </div>
                ) : (
                    <div
                    {...longPressEvents}
                    onClick={() => {
                        if (switcher === "mic") {
                            setSwitcher("vnote");
                            return;
                        }
                        setSwitcher("mic")
                    }}
                    className={` p-2 sm:p-2.5 rounded-full cursor-pointer ${classLongPress ? classLongPress : "bg-[#212121]"} `}>
                    {switcher === "mic" ? <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 sm:w-6 sm:h-6" viewBox="0 0 24 24">
                        <path fill="#fff" fillRule="evenodd" d="M12 2C9.769 2 8 3.757 8 5.828v6.344C8 14.242 9.769 16 12 16s4-1.758 4-3.828V5.828C16 3.758 14.231 2 12 2" clipRule="evenodd"></path>
                        <path fill="#fff" d="M13 20.945V23a1 1 0 1 1-2 0v-2.055A9 9 0 0 1 3 12a1 1 0 1 1 2 0a7 7 0 1 0 14 0a1 1 0 1 1 2 0a9 9 0 0 1-8 8.945"></path>
                    </svg>
                        :
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 sm:w-6 sm:h-6" viewBox="0 0 24 24">
                            <g fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}>
                                <circle cx={12} cy={12} r={4}></circle>
                                <rect width={20} height={20} x={2} y={2} rx={5}></rect>
                            </g>
                        </svg>
                    }

                </div>)}
                </div>
            </div>


            <DeleteConfirmModal
                isOpen={showDeleteConfirm}
                onClose={() => setShowDeleteConfirm(false)}
                onConfirm={handleClearSavedMessages}
                itemType="Saved Messages"
                itemName="All Saved Messages"
                title="Clear Saved Messages"
                requiredText="CLEAR"
                warning="This action will clear all your saved messages and cannot be undone."
                buttonText="Clear Messages"
            />
        </div >
    );
};

export default ChatArea;