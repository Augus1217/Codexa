import React, { useState, useRef } from 'react';
import axios from 'axios';
import BASE_URL from '../../auth/baseURL';
import { X, Image as ImageIcon, CheckCircle, BarChart2, Plus, Trash2, ShieldAlert } from 'lucide-react';
import CustomSelect from '@/components/ui/CustomSelect';


const AnnouncementComposer = ({ isOpen, onClose, teamWorkspace, onSuccess }) => {
  const [type, setType] = useState('ANNOUNCEMENT'); // 'ANNOUNCEMENT' or 'POLL'
  const [scope, setScope] = useState('TEAM'); // 'TEAM' or 'PROJECT'
  const [projectId, setProjectId] = useState('');
  
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  
  // Poll state
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState([{ text: '' }, { text: '' }]);
  const [multipleChoice, setMultipleChoice] = useState(false);
  
  const [attachments, setAttachments] = useState([]); // Simplified for now (just URLs if uploaded to cloud, or base64)
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleAddOption = () => {
    if (pollOptions.length >= 10) return;
    setPollOptions([...pollOptions, { text: '' }]);
  };

  const handleRemoveOption = (index) => {
    if (pollOptions.length <= 2) return;
    setPollOptions(pollOptions.filter((_, i) => i !== index));
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...pollOptions];
    newOptions[index].text = value;
    setPollOptions(newOptions);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (scope === 'PROJECT' && !projectId) {
      setError('Please select a project for this announcement.');
      return;
    }

    if (!title.trim()) {
      setError('Title is required.');
      return;
    }

    if (type === 'POLL') {
      if (!pollQuestion.trim()) {
        setError('Poll question is required.');
        return;
      }
      const validOptions = pollOptions.filter(o => o.text.trim());
      if (validOptions.length < 2) {
        setError('A poll must have at least two valid options.');
        return;
      }
    }

    const payload = {
      type,
      scope,
      projectId: scope === 'PROJECT' ? projectId : undefined,
      title,
      content,
      attachments,
    };

    if (type === 'POLL') {
      payload.poll = {
        question: pollQuestion,
        options: pollOptions.filter(o => o.text.trim()),
        multipleChoice
      };
    }

    try {
      setIsSubmitting(true);
      await axios.post(`${BASE_URL}/teams/${teamWorkspace.team._id}/announcements`, payload, {
        withCredentials: true
      });
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create announcement');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 sm:p-6 bg-theme-bg-primary/80 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl bg-[#0a0a0a] border border-theme-border-primary/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-white/5">
          <div>
            <h2 className="text-xl font-bold text-theme-text-primary leading-tight">Create Announcement</h2>
            <p className="text-[10px] uppercase tracking-widest font-semibold text-theme-text-disabled mt-1">
              Broadcast to your team or a specific project
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-xl transition-colors text-theme-text-muted hover:text-theme-text-primary"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <div className="flex-1 overflow-y-auto scrollbar-none p-4 sm:p-6 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
          
          {error && (
            <div className="mb-6 p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3 text-red-500 text-sm font-medium">
              <ShieldAlert className="w-5 h-5 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          <div className="space-y-6">
            
            {/* Scope Selection */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest mb-2">Scope</label>
                <div className="flex bg-[#121212] p-1 rounded-xl border border-white/5">
                  <button 
                    type="button"
                    onClick={() => setScope('TEAM')}
                    className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg transition-all ${scope === 'TEAM' ? 'bg-white text-black shadow-sm' : 'text-theme-text-muted hover:text-theme-text-primary hover:bg-theme-border-primary/5'}`}
                  >
                    Team Wide
                  </button>
                  <button 
                    type="button"
                    onClick={() => setScope('PROJECT')}
                    className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg transition-all ${scope === 'PROJECT' ? 'bg-white text-black shadow-sm' : 'text-theme-text-muted hover:text-theme-text-primary hover:bg-theme-border-primary/5'}`}
                  >
                    Project Specific
                  </button>
                </div>
              </div>

              {scope === 'PROJECT' && (
                <div>
                  <label className="block text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest mb-2">Select Project</label>
                  <CustomSelect 
                    value={projectId} 
                    onChange={(e) => setProjectId(e.target.value)}
                    className="w-full bg-[#121212] border border-white/5 rounded-xl px-4 py-2.5 text-sm text-theme-text-primary focus:outline-none focus:border-white/20 transition-colors"
                  >
                    <option value="" disabled>Choose a project...</option>
                    {teamWorkspace?.projects?.map(p => (
                      <option key={p._id} value={p._id}>{p.title}</option>
                    ))}
                  </CustomSelect>
                </div>
              )}
            </div>

            {/* Type Selection */}
            <div>
              <label className="block text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest mb-2">Announcement Type</label>
              <div className="flex gap-3">
                <button 
                  type="button"
                  onClick={() => setType('ANNOUNCEMENT')}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all border ${
                    type === 'ANNOUNCEMENT' 
                      ? 'bg-white/10 border-white/20 text-theme-text-primary' 
                      : 'bg-[#121212] border-white/5 text-theme-text-muted hover:text-theme-text-primary hover:border-theme-border-primary/10'
                  }`}
                >
                  <CheckCircle className="w-4 h-4" />
                  Standard
                </button>
                <button 
                  type="button"
                  onClick={() => setType('POLL')}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all border ${
                    type === 'POLL' 
                      ? 'bg-white/10 border-white/20 text-theme-text-primary' 
                      : 'bg-[#121212] border-white/5 text-theme-text-muted hover:text-theme-text-primary hover:border-theme-border-primary/10'
                  }`}
                >
                  <BarChart2 className="w-4 h-4" />
                  Poll
                </button>
              </div>
            </div>

            {/* Common Fields */}
            <div>
              <label className="block text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest mb-2">Title</label>
              <input 
                type="text" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Give your announcement a clear title"
                className="w-full bg-[#121212] border border-white/5 rounded-xl px-4 py-3 text-sm text-theme-text-primary font-medium focus:outline-none focus:border-white/20 transition-colors placeholder:text-zinc-600"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest mb-2">Message</label>
              <textarea 
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="What do you want to say?"
                rows={4}
                className="w-full bg-[#121212] border border-white/5 rounded-xl px-4 py-3 text-sm text-theme-text-primary focus:outline-none focus:border-white/20 transition-colors placeholder:text-zinc-600 resize-none"
              />
            </div>

            {/* Poll Specific Fields */}
            {type === 'POLL' && (
              <div className="bg-[#121212] border border-white/5 rounded-xl p-4 sm:p-5 space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest mb-2">Poll Question</label>
                  <input 
                    type="text" 
                    value={pollQuestion}
                    onChange={(e) => setPollQuestion(e.target.value)}
                    placeholder="e.g. What time works best for the all-hands?"
                    className="w-full bg-theme-bg-primary/50 border border-white/5 rounded-lg px-3 py-2 text-sm text-theme-text-primary focus:outline-none focus:border-white/20 transition-colors placeholder:text-zinc-600"
                  />
                </div>
                
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-[10px] font-bold text-theme-text-disabled uppercase tracking-widest">Options</label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={multipleChoice}
                        onChange={(e) => setMultipleChoice(e.target.checked)}
                        className="w-3.5 h-3.5 accent-white cursor-pointer rounded-sm"
                      />
                      <span className="text-[10px] font-bold text-theme-text-muted uppercase tracking-widest">Multiple Choice</span>
                    </label>
                  </div>
                  
                  <div className="space-y-2">
                    {pollOptions.map((opt, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input 
                          type="text" 
                          value={opt.text}
                          onChange={(e) => handleOptionChange(idx, e.target.value)}
                          placeholder={`Option ${idx + 1}`}
                          className="flex-1 bg-theme-bg-primary/50 border border-white/5 rounded-lg px-3 py-2 text-sm text-theme-text-primary focus:outline-none focus:border-white/20 transition-colors placeholder:text-zinc-600"
                        />
                        {pollOptions.length > 2 && (
                          <button 
                            type="button"
                            onClick={() => handleRemoveOption(idx)}
                            className="p-2 text-theme-text-disabled hover:text-red-400 hover:bg-theme-border-primary/5 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  
                  {pollOptions.length < 10 && (
                    <button 
                      type="button"
                      onClick={handleAddOption}
                      className="mt-3 flex items-center gap-1 text-xs font-bold text-info hover:text-theme-text-primary transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Option
                    </button>
                  )}
                </div>
              </div>
            )}

          </div>
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-6 border-t border-white/5 bg-[#0a0a0a] flex items-center justify-between shrink-0">
          <button 
            type="button"
            className="flex items-center gap-2 text-xs font-bold text-theme-text-muted hover:text-theme-text-primary transition-colors px-3 py-2 rounded-lg hover:bg-theme-border-primary/5 opacity-50 cursor-not-allowed"
            title="Image uploads are disabled for this demo"
          >
            <ImageIcon className="w-4 h-4" />
            Attach Image
          </button>
          
          <button 
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="bg-white hover:bg-zinc-200 text-black font-extrabold py-2.5 px-6 rounded-xl transition-all shadow-md text-sm tracking-wide disabled:opacity-50"
          >
            {isSubmitting ? 'Publishing...' : 'Publish Announcement'}
          </button>
        </div>

      </div>
    </div>
  );
};

export default AnnouncementComposer;
