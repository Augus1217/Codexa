import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { prepareTextForSpeech } from '../utils/prepareTextForSpeech';
import BASE_URL from '../Pages/auth/baseURL';

/**
 * Singleton Manager to ensure only one TTS instance runs globally
 * and to cache audio blobs to prevent redundant API calls.
 */
class TTSManager {
    constructor() {
        if (!TTSManager.instance) {
            this.activeMessageId = null;
            this.status = 'idle'; // idle, loading, playing, paused, completed, error
            this.listeners = new Set();
            this.audioElement = new Audio();
            
            // Map<messageId, blobUrl>
            this.audioCache = new Map();

            // Bind methods
            this.handlePlay = this.handlePlay.bind(this);
            this.handlePause = this.handlePause.bind(this);
            this.handleEnded = this.handleEnded.bind(this);
            this.handleError = this.handleError.bind(this);

            this.audioElement.addEventListener('play', this.handlePlay);
            this.audioElement.addEventListener('pause', this.handlePause);
            this.audioElement.addEventListener('ended', this.handleEnded);
            this.audioElement.addEventListener('error', this.handleError);

            TTSManager.instance = this;
        }
        return TTSManager.instance;
    }

    notifyListeners() {
        for (const listener of this.listeners) {
            listener({
                activeMessageId: this.activeMessageId,
                status: this.status
            });
        }
    }

    subscribe(listener) {
        this.listeners.add(listener);
        listener({
            activeMessageId: this.activeMessageId,
            status: this.status
        });
        return () => {
            this.listeners.delete(listener);
        };
    }

    handlePlay() {
        if (this.status !== 'playing') {
            this.status = 'playing';
            this.notifyListeners();
        }
    }

    handlePause() {
        if (this.status === 'playing') {
            this.status = 'paused';
            this.notifyListeners();
        }
    }

    handleEnded() {
        this.status = 'completed';
        this.notifyListeners();
        
        setTimeout(() => {
            if (this.status === 'completed') {
                this.status = 'idle';
                this.activeMessageId = null;
                this.notifyListeners();
            }
        }, 1500);
    }

    handleError(e) {
        console.error('Audio playback error:', e);
        this.status = 'error';
        this.notifyListeners();
        
        setTimeout(() => {
            if (this.status === 'error') {
                this.status = 'idle';
                this.activeMessageId = null;
                this.notifyListeners();
            }
        }, 3000);
    }

    stop() {
        this.audioElement.pause();
        this.audioElement.currentTime = 0;
        this.activeMessageId = null;
        this.status = 'idle';
        this.notifyListeners();
    }

    async play(messageId, text, options = {}) {
        const { language = 'hinglish', speed = 1.0 } = options;
        
        if (this.activeMessageId && this.activeMessageId !== messageId) {
            this.stop();
        }

        if (this.activeMessageId === messageId && (this.status === 'completed' || this.status === 'error')) {
            this.stop();
        }

        this.activeMessageId = messageId;
        this.status = 'loading';
        this.notifyListeners();

        // 1. Check Cache
        // We include language in cache key to avoid playing hinglish audio when english is selected
        const cacheKey = `${messageId}_${language}`;
        if (this.audioCache.has(cacheKey)) {
            const blobUrl = this.audioCache.get(cacheKey);
            this.audioElement.src = blobUrl;
            this.audioElement.playbackRate = speed;
            try {
                await this.audioElement.play();
            } catch (err) {
                this.handleError(err);
            }
            return;
        }

        // 2. Prepare text
        const sanitizedText = prepareTextForSpeech(text);
        if (!sanitizedText) {
            this.stop();
            return;
        }

        // 3. Fetch from Backend
        try {
            const response = await axios.post(`${BASE_URL}/shastra/tts`, {
                text: sanitizedText,
                language: language
            }, {
                withCredentials: true,
                responseType: 'blob' 
            });
            
            const blob = new Blob([response.data], { type: 'audio/mpeg' });
            const blobUrl = URL.createObjectURL(blob);
            
            this.audioCache.set(cacheKey, blobUrl);

            if (this.activeMessageId === messageId) {
                this.audioElement.src = blobUrl;
                this.audioElement.playbackRate = speed;
                await this.audioElement.play();
            }

        } catch (error) {
            if (error.response && error.response.data && error.response.data instanceof Blob) {
                // Read the blob as text to parse the JSON error
                const reader = new FileReader();
                reader.onload = () => {
                    try {
                        const errData = JSON.parse(reader.result);
                        console.error("Failed to fetch TTS:", errData.error || errData);
                    } catch (e) {
                        console.error("Failed to fetch TTS and failed to parse error response.");
                    }
                };
                reader.readAsText(error.response.data);
            } else {
                console.error("Failed to fetch TTS:", error.message || error);
            }

            this.status = 'error';
            this.notifyListeners();
            
            setTimeout(() => {
                if (this.status === 'error') {
                    this.status = 'idle';
                    this.activeMessageId = null;
                    this.notifyListeners();
                }
            }, 3000);
        }
    }

    pause() {
        if (this.status === 'playing') {
            this.audioElement.pause();
        }
    }

    resume() {
        if (this.status === 'paused') {
            this.audioElement.play().catch(this.handleError);
        }
    }
    
    // Method to explicitly cleanup URLs if needed when components unmount
    cleanup() {
        this.stop();
        for (const [id, url] of this.audioCache.entries()) {
            URL.revokeObjectURL(url);
        }
        this.audioCache.clear();
    }
}

const ttsManager = new TTSManager();

export const useTextToSpeech = () => {
    const [state, setState] = useState({
        activeMessageId: ttsManager.activeMessageId,
        status: ttsManager.status
    });

    useEffect(() => {
        const unsubscribe = ttsManager.subscribe((newState) => {
            setState(newState);
        });
        
        return () => {
            unsubscribe();
        };
    }, []);

    const play = useCallback((messageId, text, options = {}) => {
        ttsManager.play(messageId, text, options);
    }, []);

    const pause = useCallback(() => {
        ttsManager.pause();
    }, []);

    const resume = useCallback(() => {
        ttsManager.resume();
    }, []);

    const stop = useCallback(() => {
        ttsManager.stop();
    }, []);

    return {
        activeMessageId: state.activeMessageId,
        status: state.status,
        play,
        pause,
        resume,
        stop
    };
};
