import React from 'react'

const GoalsSecondHeader = ({ selectedStatus, setSelectedStatus, selectedPriority, setSelectedPriority }) => {
    const statuses = ["All", "Completed", "In Progress", "On Track", "At Risk", "Not Started", "On Hold"];
    const priorities = ["All", "Critical", "High", "Medium", "Low"];

    const statusColors = {
        "Completed": "bg-[#0070F3]/20 text-[#3291FF]",
        "In Progress": "bg-blue-500/20 text-blue-400",
        "On Track": "bg-[#0070F3]/20 text-[#3291FF]",
        "At Risk": "bg-red-500/20 text-red-400",
        "Not Started": "bg-gray-500/20 text-theme-text-secondary",
        "On Hold": "bg-[#0070F3]/20 text-[#3291FF]"
    };

    const dotColors = {
        "Completed": "bg-[#0070F3]",
        "In Progress": "bg-blue-400",
        "On Track": "bg-[#0070F3]",
        "At Risk": "bg-red-500 animate-pulse",
        "Not Started": "bg-gray-400",
        "On Hold": "bg-[#0070F3]"
    };

    return (
        <div className='hidden lg:flex flex-col gap-3 py-1 w-full font-poppins'>
            {/* Status filters */}
            <div className='flex items-center gap-4 overflow-x-auto custom-scrollbar pb-1 w-full'>
                <span className='text-theme-text-disabled text-xs shrink-0 font-bold uppercase tracking-widest min-w-[70px]'>Status:</span>
                <div className="flex items-center gap-2">
                    {statuses.map(status => (
                        <button
                            key={status}
                            onClick={() => setSelectedStatus(status)}
                            className={`whitespace-nowrap px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 flex items-center gap-2 ${selectedStatus === status
                                ? (status === 'All' ? 'bg-theme-text-primary text-theme-bg-primary font-bold' : `${statusColors[status]} border border-theme-border-primary/10 font-bold bg-theme-bg-primary`)
                                : 'bg-theme-bg-primary border border-theme-border-primary/20 text-theme-text-muted hover:bg-theme-bg-primary hover:text-theme-text-primary'
                                }`}
                        >
                            {status !== 'All' && (
                                <span className={`w-2 h-2 rounded-full ${dotColors[status] || 'bg-theme-text-primary'}`}></span>
                            )}
                            {status}
                        </button>
                    ))}
                </div>
            </div>

            {/* Priority filters */}
            <div className='flex items-center gap-4 overflow-x-auto custom-scrollbar pb-1 w-full'>
                <span className='text-theme-text-disabled text-xs shrink-0 font-bold uppercase tracking-widest min-w-[70px]'>Priority:</span>
                <div className="flex items-center gap-2">
                    {priorities.map(priority => (
                        <button
                            key={priority}
                            onClick={() => setSelectedPriority(priority)}
                            className={`whitespace-nowrap px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 ${selectedPriority === priority
                                ? 'bg-theme-text-primary text-theme-bg-primary font-bold'
                                : 'bg-theme-bg-primary border border-theme-border-primary/20 text-theme-text-muted hover:bg-theme-bg-primary hover:text-theme-text-primary'
                                }`}
                        >
                            {priority === 'Critical' && <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping mr-1"></span>}
                            {priority}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default GoalsSecondHeader