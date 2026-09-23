import React, { useState, useEffect } from 'react';
import axios from 'axios';
import BASE_URL from '../../auth/baseURL';
import { motion } from 'framer-motion';

const TeamCapacityHeatmap = ({ teamId }) => {
    const [heatmapData, setHeatmapData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCapacity = async () => {
            try {
                const res = await axios.get(`${BASE_URL}/teams/${teamId}/capacity-heatmap`, { withCredentials: true });
                setHeatmapData(res.data.heatmapData);
            } catch (err) {
                console.error("Failed to fetch capacity heatmap", err);
            } finally {
                setLoading(false);
            }
        };
        fetchCapacity();
    }, [teamId]);

    if (loading) return <div className="animate-pulse bg-[#0a0a0a] rounded-xl h-40 border border-white/10"></div>;

    return (
        <div className="bg-[#0a0a0a] rounded-xl border border-white/[0.08] overflow-hidden">
            <div className="px-5 py-4 border-b border-white/[0.06] flex items-center justify-between">
                <h2 className="text-sm font-bold text-white uppercase tracking-wider">Team Accountability Ledger</h2>
                <span className="text-[10px] text-zinc-500 uppercase">Committed Workload</span>
            </div>
            
            <div className="p-5 overflow-x-auto custom-scrollbar flex gap-4">
                {heatmapData.length === 0 ? (
                    <div className="text-sm text-zinc-500">No active team members.</div>
                ) : (
                    heatmapData.map((item, idx) => {
                        const { developer, capacity } = item;
                        if (!developer) return null;
                        
                        const capRatio = capacity.committedHours / (capacity.capacityCeiling || 40);
                        const isOverloaded = capRatio > 1;
                        const isIdle = capRatio === 0;

                        return (
                            <motion.div 
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.2, delay: idx * 0.05 }}
                                key={developer._id}
                                className={`min-w-[200px] shrink-0 rounded-xl border p-4 flex flex-col ${isOverloaded ? 'bg-amber-500/[0.03] border-amber-500/20' : isIdle ? 'bg-white/[0.02] border-white/5 opacity-70' : 'bg-[#000000] border-white/[0.08]'}`}
                            >
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center overflow-hidden shrink-0 border border-white/10">
                                        {developer.photoUrl?.url && developer.photoUrl.url !== "https://geographyandyou.com/images/user-profile.png" ? (
                                            <img src={developer.photoUrl.url} alt={developer.firstName} className="w-full h-full object-cover" />
                                        ) : (
                                            <span className="text-xs font-bold text-white">{developer.firstName?.charAt(0)}{developer.lastName?.charAt(0)}</span>
                                        )}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="text-sm font-bold text-zinc-200 truncate">{developer.firstName} {developer.lastName}</div>
                                        <div className="text-[10px] text-zinc-500 flex items-center gap-2">
                                            <span>{capacity.activeIssueCount} active</span>
                                            {isOverloaded && <span className="text-amber-500 font-medium tracking-wider">OVERLOADED</span>}
                                            {isIdle && <span className="text-zinc-400 font-medium tracking-wider">IDLE</span>}
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="mt-auto">
                                    <div className="flex justify-between items-end mb-1.5">
                                        <span className="text-xs text-zinc-400">Load</span>
                                        <span className="text-sm font-medium text-white">{capacity.committedHours.toFixed(1)} <span className="text-zinc-500 text-[10px]">/ {capacity.capacityCeiling}h</span></span>
                                    </div>
                                    <div className="w-full h-1.5 bg-zinc-900 rounded-full overflow-hidden">
                                        <div 
                                            className={`h-full rounded-full ${isOverloaded ? 'bg-amber-500' : isIdle ? 'bg-white/20' : 'bg-white'}`}
                                            style={{ width: `${Math.min(100, capRatio * 100)}%` }}
                                        />
                                    </div>
                                    <div className="flex justify-between items-center mt-3 pt-3 border-t border-white/5">
                                        <span className="text-[10px] text-zinc-500">Verified History</span>
                                        <span className="text-xs font-medium text-zinc-300">{capacity.verifiedHoursTotal.toFixed(1)}h</span>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default TeamCapacityHeatmap;
