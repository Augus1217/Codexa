---
sidebar_position: 4
title: "Shastra AI Bot"
description: "How to use the Shastra AI chatbot for developer assistance."
---

# Shastra AI Bot

Shastra AI is CodeSarthi's built-in chatbot powered by Gemini. It provides developer assistance, code explanations, and platform guidance.

## Start a conversation

1. Navigate to **Shastra AI** in the sidebar.
2. Click **New Conversation**.
3. Type your question and press Enter.

```bash
# Create conversation
POST /api/conversations
Body: { "title": "Help with React hooks" }

# Send message
POST /api/conversations/:id/messages
Body: { "content": "Explain useEffect cleanup functions" }
```

## Features

- **Code explanations**: paste code and ask for explanations
- **Platform guidance**: ask how to use CodeSarthi features
- **Developer Q&A**: general programming questions
- **Context-aware**: the bot has knowledge of the CodeSarthi platform via `configs/botKnowledge.js` (23KB knowledge base)

## Manage conversations

```bash
# List all conversations
GET /api/conversations

# Get conversation with messages
GET /api/conversations/:id

# Rename conversation
PATCH /api/conversations/:id
Body: { "title": "New title" }

# Delete conversation
DELETE /api/conversations/:id
```

## Message interactions

```bash
# React to a message
PATCH /api/messages/:id/reaction
Body: { "reaction": "👍" }

# Regenerate AI response
POST /api/messages/:id/regenerate

# Edit a message (triggers new AI response)
PATCH /api/messages/:id
Body: { "content": "Updated question" }
```

## Share a conversation

Share a conversation publicly via a unique link:

```bash
POST /api/conversations/:id/share
# Returns: { shareId: "..." }
```

Anyone can view it at:

```bash
GET /api/share/:shareId
# Public — no auth required
```

Frontend URL: `https://codesarthi.in/shastra/share/:shareId`

## Text-to-speech

AI responses can be read aloud using ElevenLabs TTS:

```bash
POST /api/shastra/tts
Body: { "text": "...", "language": "english" }
# Languages: english, hindi, hinglish
```

Returns an audio stream.

## Rate limiting

Bot chat and message endpoints are rate-limited to prevent abuse.
