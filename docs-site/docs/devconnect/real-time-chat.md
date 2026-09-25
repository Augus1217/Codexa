---
sidebar_position: 2
title: "Real-time Chat"
description: "How to use direct messages, group chats, and attachments."
---

# Real-time Chat

Chat with your connections in real time using WebSocket-powered messaging.

## Start a conversation

Click on a connection's name to open a DM. The first message creates a `private` conversation automatically.

## Message types

| Type | Description |
|------|-------------|
| `text` | Plain text message |
| `image` | Image attachment |
| `video` | Video attachment |
| `audio` | Audio attachment |
| `file` | Generic file attachment |
| `code` | Code snippet |
| `system` | System-generated message |

## Send a message (WebSocket)

Messages are sent over WebSocket for real-time delivery:

```json
{
  "does": "message",
  "clientMessageId": "uuid-v4",
  "conversationId": "existing-conversation-id",
  "content": "Hello!",
  "messageType": "text",
  "members": ["userId1", "userId2"],
  "type": "private"
}
```

For new conversations, omit `conversationId` and include `members` + `type`.

## Send a message (HTTP fallback)

```bash
POST /api/send-message
Body: {
  "conversationId": "...",
  "content": "Hello!",
  "messageType": "text"
}
```

## Fetch messages

```bash
POST /api/get-message/:conversationId
```

Returns paginated messages for the conversation.

## Edit a message

```bash
PUT /api/messages/:id
Body: { "content": "Updated content" }
```

## Delete a message

```bash
DELETE /api/messages/:id
```

## Reply to a message

Include the `replyTo` field when sending:

```json
{
  "does": "message",
  "replyTo": "original-message-id",
  "content": "Great point!",
  "messageType": "text"
}
```

## Typing indicators

Send typing status over WebSocket:

```json
{
  "does": "typing",
  "conversationId": "...",
  "isTyping": true,
  "members": ["userId1", "userId2"],
  "conversationType": "private"
}
```

Other members receive:

```json
{
  "type": "typing",
  "conversationId": "...",
  "senderId": "...",
  "isTyping": true,
  "createdAt": "2026-01-15T..."
}
```

## Attachments

Upload a file first, then reference it in the message:

```bash
# Upload
POST /api/attachments/upload
Content-Type: multipart/form-data
Field: file

# Response: { attachmentId, url, ... }

# Send message with attachment
{
  "does": "message",
  "attachments": ["attachmentId"],
  "messageType": "image"
}

# Delete attachment
DELETE /api/attachments/:attachmentId
```

## List conversations

```bash
GET /api/chats
```

Returns all conversations with last message and unread counts.
