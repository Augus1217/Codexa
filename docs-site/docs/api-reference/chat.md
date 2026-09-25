---
sidebar_position: 5
title: "Chat"
description: "API reference for chat, message, and attachment endpoints."
---

# API Reference — Chat

Endpoints for conversations, messages, and file attachments. Real-time messaging uses WebSocket — see [WebSocket Reference](./websocket.md).

## Conversations

### GET `/api/chats`

List all conversations for the current user.

**Auth**: `userAuth`

Returns conversations with last message, unread counts, and member info.

---

### POST `/api/send-message`

Send a message via HTTP (fallback when WebSocket is unavailable).

**Auth**: `userAuth`

**Request body:**

```json
{
  "conversationId": "...",
  "content": "Hello!",
  "messageType": "text"
}
```

---

### POST `/api/get-message/:conversationId`

Fetch messages for a conversation (paginated).

**Auth**: `userAuth`

---

### GET `/api/saved-messages`

Get or create the user's saved messages conversation.

**Auth**: `userAuth`

---

### DELETE `/api/saved-messages/clear`

Clear all saved messages.

**Auth**: `userAuth`

## Messages

### PUT `/api/messages/:id`

Edit a message.

**Auth**: `userAuth`

**Request body:**

```json
{ "content": "Updated message content" }
```

---

### DELETE `/api/messages/:id`

Delete a message.

**Auth**: `userAuth`

## Attachments

### POST `/api/attachments/upload`

Upload a file attachment.

**Auth**: `userAuth`

**Request**: `multipart/form-data` with `file` field.

**Response (200):**

```json
{
  "data": {
    "_id": "...",
    "url": "https://res.cloudinary.com/...",
    "originalName": "screenshot.png",
    "mimeType": "image/png",
    "size": 245760
  }
}
```

Uploaded to Cloudinary.

---

### DELETE `/api/attachments/:attachmentId`

Delete an attachment.

**Auth**: `userAuth`
