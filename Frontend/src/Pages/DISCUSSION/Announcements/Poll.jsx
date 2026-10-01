import React, { useState } from 'react';
import axios from 'axios';
import BASE_URL from '../../auth/baseURL';

const Poll = ({ announcementId, teamId, poll, pollData, onVoted }) => {
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  
  const hasVoted = pollData?.userVotedOptionIds?.length > 0;
  const isClosed = poll.isClosed || (poll.closesAt && new Date(poll.closesAt) < new Date());
  
  const totalVotes = pollData?.totalVotes || 0;

  const handleToggleOption = (optId) => {
    if (hasVoted || isClosed) return;
    
    if (poll.multipleChoice) {
      setSelectedOptions(prev => 
        prev.includes(optId) ? prev.filter(id => id !== optId) : [...prev, optId]
      );
    } else {
      setSelectedOptions([optId]);
    }
  };

  const handleVote = async () => {
    if (selectedOptions.length === 0) return;
    try {
      setSubmitting(true);
      await axios.post(`${BASE_URL}/teams/${teamId}/announcements/${announcementId}/vote`, {
        optionIds: selectedOptions
      }, {
        withCredentials: true
      });
      onVoted();
    } catch (error) {
      console.error("Failed to vote", error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full bg-[#121212] rounded-xl border border-white/5 p-4">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-bold text-theme-text-primary leading-tight pr-4">
          {poll.question}
        </h4>
        {isClosed && (
          <span className="text-[10px] font-bold uppercase tracking-widest text-red-400 bg-red-400/10 px-2 py-1 rounded-md shrink-0">
            Closed
          </span>
        )}
      </div>

      <div className="space-y-2">
        {poll.options.map(opt => {
          const voteCount = pollData?.voteCounts?.[opt._id] || 0;
          const percentage = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0;
          const isSelected = selectedOptions.includes(opt._id);
          const isUserVote = pollData?.userVotedOptionIds?.includes(opt._id);
          
          return (
            <div 
              key={opt._id}
              onClick={() => handleToggleOption(opt._id)}
              className={`relative overflow-hidden rounded-xl border transition-all ${
                hasVoted || isClosed 
                  ? 'cursor-default border-white/5 bg-theme-border-primary/5' 
                  : `cursor-pointer hover:border-white/20 ${isSelected ? 'border-white/30 bg-white/10' : 'border-white/5 bg-theme-bg-primary/20'}`
              }`}
            >
              {/* Progress bar background for results */}
              {(hasVoted || isClosed) && (
                <div 
                  className={`absolute top-0 left-0 bottom-0 transition-all duration-1000 ease-out opacity-20 ${
                    isUserVote ? 'bg-info' : 'bg-white'
                  }`}
                  style={{ width: `${percentage}%` }}
                />
              )}
              
              <div className="relative z-10 flex items-center justify-between p-3">
                <div className="flex items-center gap-3">
                  {/* Radio / Checkbox indicator for active polling */}
                  {!(hasVoted || isClosed) && (
                    <div className={`w-4 h-4 shrink-0 rounded flex items-center justify-center border transition-colors ${
                      poll.multipleChoice ? 'rounded-md' : 'rounded-full'
                    } ${
                      isSelected ? 'border-white bg-white' : 'border-zinc-600'
                    }`}>
                      {isSelected && (
                        <div className={`w-2 h-2 bg-theme-bg-primary ${poll.multipleChoice ? 'rounded-sm' : 'rounded-full'}`} />
                      )}
                    </div>
                  )}
                  <span className={`text-sm font-medium ${isUserVote ? 'text-theme-text-primary' : 'text-theme-text-secondary'}`}>
                    {opt.text}
                  </span>
                </div>
                
                {/* Result percentages */}
                {(hasVoted || isClosed) && (
                  <div className="flex flex-col items-end pl-2">
                    <span className={`text-sm font-bold ${isUserVote ? 'text-info' : 'text-theme-text-muted'}`}>
                      {percentage}%
                    </span>
                    <span className="text-[10px] text-theme-text-disabled font-medium">
                      {voteCount} votes
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-between">
        <span className="text-xs text-theme-text-disabled font-medium">
          {totalVotes} {totalVotes === 1 ? 'vote' : 'votes'}
          {poll.multipleChoice && !(hasVoted || isClosed) && ' • Select multiple'}
        </span>
        
        {!(hasVoted || isClosed) && (
          <button
            onClick={handleVote}
            disabled={selectedOptions.length === 0 || submitting}
            className="px-4 py-1.5 bg-white text-black text-xs font-bold rounded-lg hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {submitting ? 'Voting...' : 'Vote'}
          </button>
        )}
      </div>
    </div>
  );
};

export default Poll;
