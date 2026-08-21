const axios = require('axios');
require('dotenv').config({ path: '/Users/vineetchandel/Developer/CodeSarthi-main/Backend/.env' });

async function testElevenLabs() {
    const apiKey = process.env.ELEVENLABS_API_KEY;
    const voiceId = process.env.ELEVENLABS_VOICE_ID || 'TX3LPaxmHKreDi99RSVq';
    const modelId = process.env.ELEVENLABS_MODEL_ID || 'eleven_flash_v2_5';
    
    if (!apiKey || apiKey === 'your_elevenlabs_api_key_here') {
        console.log("TEST FAILED: API key is missing or is the placeholder 'your_elevenlabs_api_key_here'.");
        return;
    }

    console.log("Testing with Voice ID:", voiceId);
    console.log("Testing with Model ID:", modelId);

    const url = `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/stream`;

    try {
        const response = await axios.post(url, {
            text: "Hello, this is a test.",
            model_id: modelId,
            voice_settings: {
                stability: 0.45,
                similarity_boost: 0.8
            }
        }, {
            headers: {
                'xi-api-key': apiKey,
                'Content-Type': 'application/json',
                'Accept': 'audio/mpeg'
            },
            responseType: 'stream'
        });

        console.log("TEST SUCCESS! Received stream from ElevenLabs.");
    } catch (error) {
        if (error.response) {
            console.log(`TEST FAILED: HTTP ${error.response.status}`);
            error.response.data.on('data', chunk => {
                console.log("Error details:", chunk.toString());
            });
        } else {
            console.log("TEST FAILED: ", error.message);
        }
    }
}

testElevenLabs();
