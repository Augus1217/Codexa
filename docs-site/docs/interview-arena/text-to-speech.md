---
sidebar_position: 5
title: "Text-to-Speech"
description: "How to use ElevenLabs TTS integration with the Shastra AI Bot."
---

# Text-to-Speech (TTS)

The Shastra AI Bot supports Text-to-Speech (TTS) allowing you to listen to the AI's responses instead of reading them. This is powered by the **ElevenLabs API**.

## Using TTS

1. Open a conversation with the **Shastra AI Bot**.
2. When the AI responds, you will see a **Speaker Icon** next to the message.
3. Click the icon to generate and play the audio.

## Language Support

The TTS system supports multiple languages to better accommodate different developers. When requesting TTS generation, you can specify the desired language style:

- `english`
- `hindi`
- `hinglish`

The system automatically selects the appropriate ElevenLabs voice model based on the language.

## API Endpoint

If you are interacting with the API directly:

```bash
POST /api/shastra/tts
Body: {
  "text": "The response text to be spoken.",
  "language": "english"
}
```

This endpoint returns an audio stream that can be played directly in the browser via an HTML `<audio>` element or the Web Audio API.

## Requirements

To run this locally, you must provide an ElevenLabs API key in your `.env` file:

```env
ELEVEN_LABS_API_KEY=your_api_key_here
```
