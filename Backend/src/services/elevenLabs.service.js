const axios = require('axios');

class ElevenLabsService {
    constructor() {
        this.apiKey = process.env.ELEVENLABS_API_KEY;
        this.voiceMap = {
            hinglish: process.env.ELEVENLABS_HINGLISH_VOICE_ID,
            english: process.env.ELEVENLABS_ENGLISH_VOICE_ID,
            hindi: process.env.ELEVENLABS_HINDI_VOICE_ID
        };
        this.legacyVoiceId = process.env.ELEVENLABS_VOICE_ID; // Fallback
        this.modelId = process.env.ELEVENLABS_MODEL_ID || 'eleven_flash_v2_5';
        this.baseUrl = 'https://api.elevenlabs.io/v1';
    }

    async generateSpeech(text, language = 'hinglish') {
        console.log(`[TTS] Request received for language: ${language}`);
        console.log(`[TTS] Text length: ${text.length}`);

        if (!this.apiKey) {
            throw { code: "ELEVENLABS_API_KEY_MISSING", message: "ElevenLabs API key is not configured." };
        }
        
        const targetVoiceId = this.voiceMap[language.toLowerCase()] || this.voiceMap['hinglish'] || this.legacyVoiceId;

        if (!targetVoiceId) {
            throw { code: "ELEVENLABS_VOICE_ID_MISSING", message: `ElevenLabs voice ID is not configured for ${language}.` };
        }

        console.log(`[TTS] Voice configured: yes (${targetVoiceId})`);
        console.log(`[TTS] Model: ${this.modelId}`);

        const url = `${this.baseUrl}/text-to-speech/${targetVoiceId}/stream`;

        const data = {
            text: text,
            model_id: this.modelId,
            voice_settings: {
                stability: 0.45,
                similarity_boost: 0.8,
                style: 0.15,
                use_speaker_boost: true,
                speed: 1.0
            }
        };

        const config = {
            headers: {
                'xi-api-key': this.apiKey,
                'Content-Type': 'application/json',
                'Accept': 'audio/mpeg'
            },
            responseType: 'stream'
        };

        console.log(`[TTS] ElevenLabs request started`);

        try {
            const response = await axios.post(url, data, config);
            console.log(`[TTS] ElevenLabs stream started`);
            return response.data; // Readable stream
        } catch (error) {
            console.error(`[TTS] ElevenLabs error:`, error.response ? error.response.data : error.message);
            if (error.response) {
                const status = error.response.status;
                if (status === 401) {
                    throw { code: 'ELEVENLABS_UNAUTHORIZED', message: 'Invalid ElevenLabs API key.' };
                } else if (status === 402) {
                    throw { code: 'ELEVENLABS_PAYMENT_REQUIRED', message: 'Free users cannot use library voices via the API. Please upgrade your subscription or use a standard voice.' };
                } else if (status === 403) {
                    throw { code: 'ELEVENLABS_FORBIDDEN', message: 'ElevenLabs access denied. Check account permissions/subscription.' };
                } else if (status === 404) {
                    throw { code: 'ELEVENLABS_VOICE_NOT_FOUND', message: 'ElevenLabs voice or endpoint not found. Verify ELEVENLABS_VOICE_ID.' };
                } else if (status === 429) {
                    throw { code: 'ELEVENLABS_RATE_LIMIT', message: 'ElevenLabs rate limit or quota exceeded.' };
                } else if (status >= 500) {
                    throw { code: 'ELEVENLABS_SERVER_ERROR', message: 'ElevenLabs service temporarily unavailable.' };
                }
            }
            
            const detailedMsg = error.response && error.response.data && error.response.data.detail 
                ? (typeof error.response.data.detail === 'string' ? error.response.data.detail : error.response.data.detail.message)
                : error.message;

            throw { code: 'ELEVENLABS_UNKNOWN_ERROR', message: `ElevenLabs TTS generation failed: ${detailedMsg}` };
        }
    }
}

module.exports = new ElevenLabsService();
