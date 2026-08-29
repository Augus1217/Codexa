import React, { useState } from 'react';
import axios from 'axios';
import BASE_URL from '../../../auth/baseURL';

export default function AnnouncementComposer({ projectId, teamId, onPublished, onCancel }) {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [isPoll, setIsPoll] = useState(false);
    const [pollQuestion, setPollQuestion] = useState('');
    const [pollOptions, setPollOptions] = useState(['', '']);
    const [publishing, setPublishing] = useState(false);
    const [error, setError] = useState(null);

    const handlePublish = async () => {
        if (!title.trim() || !content.trim()) {
            setError("Title and content are required.");
            return;
        }

        if (isPoll) {
            const validOptions = pollOptions.filter(o => o.trim() !== '');
            if (validOptions.length < 2) {
                setError("A poll requires at least 2 options.");
                return;
            }
        }

        try {
            setPublishing(true);
            setError(null);

            const payload = {
                type: isPoll ? 'POLL' : 'ANNOUNCEMENT',
                title,
                content,
                attachments: [] // Future: add image upload
            };

            if (isPoll) {
                payload.poll = {
                    question: pollQuestion || title,
                    options: pollOptions.filter(o => o.trim() !== '').map(text => ({ text })),
                    multipleChoice: false
                };
            }

            const endpoint = teamId && teamId !== 'null'
                ? `${BASE_URL}/teams/${teamId}/projects/${projectId}/communication`
                : `${BASE_URL}/personal-projects/${projectId}/communication`;

            await axios.post(endpoint, payload, { withCredentials: true });
            
            setTitle('');
            setContent('');
            setIsPoll(false);
            setPollOptions(['', '']);
            if (onPublished) onPublished();
        } catch (err) {
            console.error("Failed to publish:", err);
            setError("Failed to publish announcement.");
        } finally {
            setPublishing(false);
        }
    };

    return (
        <div className="bg-[#121212] border border-white/10 rounded-2xl p-5 mb-8">
            <h3 className="text-lg font-medium text-white mb-4">Project Announcement</h3>
            
            {error && <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-500 rounded-lg text-sm">{error}</div>}

            <input
                type="text"
                placeholder="Title"
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full bg-transparent border-b border-white/10 text-white placeholder:text-zinc-500 pb-2 mb-4 focus:outline-none focus:border-white/30 text-lg"
            />

            <textarea
                placeholder="Write your announcement..."
                value={content}
                onChange={e => setContent(e.target.value)}
                rows={4}
                className="w-full bg-white/5 border border-white/5 rounded-xl p-3 text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/20 mb-4 resize-none"
            />

            {isPoll && (
                <div className="bg-[#1a1a1a] p-4 rounded-xl border border-white/5 mb-4">
                    <input
                        type="text"
                        placeholder="Poll Question (optional, uses announcement title if empty)"
                        value={pollQuestion}
                        onChange={e => setPollQuestion(e.target.value)}
                        className="w-full bg-transparent border-b border-white/10 text-white pb-2 mb-4 focus:outline-none focus:border-white/30 text-sm"
                    />
                    <h4 className="text-sm font-medium text-white mb-3">Poll Options</h4>
                    {pollOptions.map((opt, idx) => (
                        <div key={idx} className="flex gap-2 mb-2">
                            <input
                                type="text"
                                placeholder={`Option ${idx + 1}`}
                                value={opt}
                                onChange={e => {
                                    const newOpts = [...pollOptions];
                                    newOpts[idx] = e.target.value;
                                    setPollOptions(newOpts);
                                }}
                                className="flex-1 bg-transparent border-b border-white/10 text-white pb-1 focus:outline-none focus:border-white/30 text-sm"
                            />
                            {idx >= 2 && (
                                <button
                                    onClick={() => setPollOptions(pollOptions.filter((_, i) => i !== idx))}
                                    className="text-zinc-500 hover:text-red-400"
                                >
                                    &times;
                                </button>
                            )}
                        </div>
                    ))}
                    <button
                        onClick={() => setPollOptions([...pollOptions, ''])}
                        className="text-xs text-blue-400 hover:text-blue-300 mt-2"
                    >
                        + Add option
                    </button>
                </div>
            )}

            <div className="flex justify-between items-center">
                <div className="flex gap-2">
                    <button
                        onClick={() => setIsPoll(!isPoll)}
                        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${isPoll ? 'bg-blue-500/20 text-blue-400' : 'bg-white/5 text-zinc-400 hover:bg-white/10'}`}
                    >
                        {isPoll ? 'Remove Poll' : 'Add Poll'}
                    </button>
                </div>
                
                <div className="flex gap-2">
                    {onCancel && (
                        <button
                            onClick={onCancel}
                            className="px-4 py-1.5 rounded-lg text-sm text-zinc-400 hover:text-white"
                        >
                            Cancel
                        </button>
                    )}
                    <button
                        onClick={handlePublish}
                        disabled={publishing}
                        className="px-5 py-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
                    >
                        {publishing ? 'Publishing...' : 'Publish'}
                    </button>
                </div>
            </div>
        </div>
    );
}
