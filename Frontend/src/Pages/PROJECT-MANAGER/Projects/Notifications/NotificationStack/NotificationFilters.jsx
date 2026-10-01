import React from 'react';

export default function NotificationFilters({ currentFilter, setFilter }) {
    const filters = ['All', 'Unread', 'Verification', 'Communication'];

    return (
        <div className="flex gap-2">
            {filters.map(filter => (
                <button
                    key={filter}
                    onClick={() => setFilter(filter)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                        currentFilter === filter
                            ? 'bg-theme-text-primary text-theme-bg-primary'
                            : 'bg-theme-border-primary/5 text-theme-text-muted hover:text-theme-text-primary hover:bg-white/10'
                    }`}
                >
                    {filter}
                </button>
            ))}
        </div>
    );
}
