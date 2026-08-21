import React from 'react';
import { motion } from 'framer-motion';

export const ShastraThinking = () => {
    return (
        <div className="flex items-center gap-3 py-1">
            <div className="relative flex items-center justify-center w-6 h-6">
                <motion.div
                    animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute inset-0 bg-purple-500/30 rounded-full blur-sm"
                />
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                    className="w-4 h-4 rounded-full border-2 border-transparent border-t-purple-400 border-r-purple-400"
                />
            </div>
            <span className="text-sm font-medium bg-gradient-to-r from-purple-400 to-indigo-400 bg-clip-text text-transparent animate-pulse">
                Thinking...
            </span>
        </div>
    );
};

export const ShastraAudioLoader = () => {
    return (
        <div className="flex items-center gap-1 h-3">
            {[...Array(4)].map((_, i) => (
                <motion.div
                    key={i}
                    animate={{ height: ['40%', '100%', '40%'] }}
                    transition={{
                        duration: 0.8,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: i * 0.15
                    }}
                    className="w-0.5 bg-purple-400 rounded-full"
                />
            ))}
        </div>
    );
};

export const ShastraSkeleton = () => {
    return (
        <div className="space-y-3 w-full max-w-lg mt-2">
            <div className="h-4 bg-white/5 rounded-md w-3/4 animate-pulse" />
            <div className="h-4 bg-white/5 rounded-md w-full animate-pulse" />
            <div className="h-4 bg-white/5 rounded-md w-5/6 animate-pulse" />
        </div>
    );
};
