import { useEffect, useRef, useState } from 'react';

export const useAudioVisualizer = (isListening, isPaused = false) => {
    const [frequencies, setFrequencies] = useState(new Array(20).fill(0));
    const audioContextRef = useRef(null);
    const analyserRef = useRef(null);
    const sourceRef = useRef(null);
    const animationFrameRef = useRef(null);
    const streamRef = useRef(null);

    useEffect(() => {
        if (!isListening) {
            if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
            
            // Clean up audio context
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
                streamRef.current = null;
            }
            if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
                audioContextRef.current.close().catch(console.error);
                audioContextRef.current = null;
            }
            return;
        }

        const initAudio = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                streamRef.current = stream;
                
                const AudioContextClass = window.AudioContext || window.webkitAudioContext;
                const audioCtx = new AudioContextClass();
                const analyser = audioCtx.createAnalyser();
                
                analyser.fftSize = 64; // Small size for just a few frequency bins
                const source = audioCtx.createMediaStreamSource(stream);
                source.connect(analyser);

                audioContextRef.current = audioCtx;
                analyserRef.current = analyser;
                sourceRef.current = source;

                const bufferLength = analyser.frequencyBinCount;
                const dataArray = new Uint8Array(bufferLength);

                const updateFrequencies = () => {
                    if (isPaused) {
                        setFrequencies(new Array(20).fill(0));
                        animationFrameRef.current = requestAnimationFrame(updateFrequencies);
                        return;
                    }

                    analyser.getByteFrequencyData(dataArray);
                    
                    // Create a 10-bar array representing lower (voice) frequencies
                    const half = [];
                    for (let i = 0; i < 10; i++) {
                        const dataIndex = Math.floor(i * (bufferLength / 25)); 
                        let value = dataArray[dataIndex] || 0;
                        half.push(value / 255);
                    }
                    
                    // Mirror the array so the most active (lowest) frequencies are in the center
                    // Resulting in a symmetrical wave that stretches from the middle
                    const reversedHalf = [...half].reverse();
                    const mappedFrequencies = [...reversedHalf, ...half];
                    
                    setFrequencies(mappedFrequencies);
                    animationFrameRef.current = requestAnimationFrame(updateFrequencies);
                };
                updateFrequencies();
            } catch (err) {
                console.error("Audio visualization error:", err);
            }
        };

        initAudio();

        return () => {
            if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
                streamRef.current = null;
            }
            if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
                audioContextRef.current.close().catch(console.error);
                audioContextRef.current = null;
            }
        };
    }, [isListening, isPaused]);

    return isListening ? frequencies : new Array(20).fill(0);
};
