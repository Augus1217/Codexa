const elevenLabsService = require('../services/elevenLabs.service');

// @desc    Generate TTS audio stream
// @route   POST /api/shastra/tts
const generateTTS = async (req, res) => {
    try {
        const { text, language } = req.body;

        if (!text || typeof text !== 'string' || text.trim().length === 0) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'INVALID_TEXT',
                    message: 'Text must be provided and cannot be empty.'
                }
            });
        }

        let processedText = text.trim();
        // Prevent unnecessarily massive requests by truncating if it exceeds a reasonable limit
        if (processedText.length > 2500) {
            processedText = processedText.substring(0, 2500);
        }

        // We fetch the stream from ElevenLabs
        const audioStream = await elevenLabsService.generateSpeech(processedText, language);

        // Set correct headers for streaming audio playback in browser
        res.setHeader('Content-Type', 'audio/mpeg');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Transfer-Encoding', 'chunked');

        // Pipe the stream directly to the response
        audioStream.pipe(res);
        
        audioStream.on('end', () => {
            console.log(`[TTS] TTS completed`);
        });

        audioStream.on('error', (err) => {
            console.error("[TTS] Stream piping error:", err.message || err);
            if (!res.headersSent) {
                res.status(500).json({
                    success: false,
                    error: {
                        code: 'STREAM_ERROR',
                        message: 'Audio stream failed during playback.'
                    }
                });
            } else {
                res.end();
            }
        });

    } catch (error) {
        // We expect custom structured errors from elevenLabsService
        if (error.code && error.message) {
            return res.status(error.code === 'ELEVENLABS_UNAUTHORIZED' || error.code === 'ELEVENLABS_FORBIDDEN' ? 403 :
                            error.code === 'ELEVENLABS_VOICE_NOT_FOUND' ? 404 :
                            error.code === 'ELEVENLABS_PAYMENT_REQUIRED' ? 402 :
                            error.code === 'ELEVENLABS_RATE_LIMIT' ? 429 : 500)
                      .json({ success: false, error });
        }
        
        console.error("[TTS] Error in generateTTS:", error);
        res.status(500).json({
            success: false,
            error: {
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Failed to generate text-to-speech audio.'
            }
        });
    }
};

module.exports = {
    generateTTS
};
