---
sidebar_position: 4
title: "Connections"
description: "API reference for connection and social endpoints."
---

# API Reference — Connections

Endpoints for managing developer connections, blocking, and the discovery feed.

## POST `/api/request/send/:toUserName`

Send a connection request to another user.

**Auth**: `userAuth`

**Response (200):**

```json
{ "message": "Connection request sent" }
```

**Errors**: `400` if already connected or request pending.

---

## POST `/api/request/review/:status/:connectionId`

Accept or reject a connection request.

**Auth**: `userAuth`

**URL parameters:**

| Parameter | Values |
|-----------|--------|
| `status` | `accepted`, `rejected` |
| `connectionId` | Connection request ID |

---

## GET `/api/user/connections`

List all accepted connections.

**Auth**: `userAuth`

---

## DELETE `/api/user/connections/:connectionUserId`

Remove an existing connection.

**Auth**: `userAuth`

---

## GET `/api/user/requests/received`

List pending received connection requests.

**Auth**: `userAuth`

---

## GET `/api/user/requests/send`

List pending sent connection requests.

**Auth**: `userAuth`

---

## DELETE `/api/user/requests/send/:requestId`

Cancel a pending sent request.

**Auth**: `userAuth`

---

## POST `/api/block/:toUserName`

Block a user. Prevents connection requests and messages.

**Auth**: `userAuth`

---

## GET `/api/user/blocked`

List blocked users.

**Auth**: `userAuth`

---

## DELETE `/api/user/blocked/:blockedConUserId`

Unblock a user.

**Auth**: `userAuth`

---

## GET `/api/user/feed`

Discovery feed of developers to connect with. Excludes existing connections and blocked users.

**Auth**: `userAuth`
