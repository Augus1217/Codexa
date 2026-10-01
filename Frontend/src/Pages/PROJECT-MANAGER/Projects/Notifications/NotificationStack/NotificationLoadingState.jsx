import React from 'react';

export default function NotificationLoadingState() {
    return (
        <div className="space-y-4">
            {[1, 2, 3].map((i) => (
                <div key={i} className="p-5 rounded-xl border border-theme-border-primary/10 bg-theme-bg-tertiary flex gap-4 animate-pulse">
                    <div className="w-5 h-5 rounded-md bg-white/10 mt-0.5"></div>
                    <div className="flex-1">
                        <div className="h-4 bg-white/10 rounded w-1/3 mb-3"></div>
                        <div className="h-3 bg-theme-border-primary/5 rounded w-2/3 mb-2"></div>
                        <div className="h-3 bg-theme-border-primary/5 rounded w-1/2 mb-4"></div>
                        <div className="flex justify-between items-center mt-4">
                            <div className="h-3 bg-theme-border-primary/5 rounded w-16"></div>
                            <div className="h-8 bg-white/10 rounded w-24"></div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
