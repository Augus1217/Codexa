---
sidebar_position: 6
title: "Teams"
description: "API reference for team management endpoints."
---

# API Reference — Teams

Endpoints for creating teams, managing members, invites, and team settings.

## POST `/api/teams/`

Create a new team.

**Auth**: `userAuth`

**Request body:**

```json
{
  "name": "Backend Squad",
  "description": "Core API development team"
}
```

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `name` | string | ✅ | Max 80 chars |
| `description` | string | — | Max 500 chars |

**Response (201):**

Creates the team, a `TeamMember` record with `role: "leader"`, and a general team conversation.

```json
{
  "message": "Team created",
  "data": {
    "_id": "...",
    "name": "Backend Squad",
    "description": "Core API development team",
    "ownerId": "...",
    "createdBy": "...",
    "memberCount": 1,
    "status": "active",
    "generalConversationId": "..."
  }
}
```

---

## GET `/api/teams/mine`

List all teams the current user belongs to.

**Auth**: `userAuth`

**Response (200):**

```json
{
  "data": [
    {
      "_id": "...",
      "name": "Backend Squad",
      "memberCount": 4,
      "status": "active"
    }
  ]
}
```

---

## POST `/api/teams/join`

Join a team using an invite code.

**Auth**: `userAuth` + rate limited

**Request body:**

```json
{
  "inviteCode": "abc123xyz"
}
```

**Response (200):**

Creates a `TeamMember` with `role: "member"`, increments `Team.memberCount`, adds user to the general conversation.

**Error responses:**

| Status | Cause |
|--------|-------|
| `400` | Already a member |
| `404` | Invalid or expired invite code |
| `429` | Rate limit exceeded |

---

## GET `/api/teams/invite/:code`

Get team details for an invite link. Used by the invite page to show team info before joining.

**Auth**: None (public)

**Response (200):**

```json
{
  "data": {
    "_id": "...",
    "name": "Backend Squad",
    "description": "Core API development team",
    "memberCount": 4,
    "logo": "..."
  }
}
```

---

## GET `/api/teams/:teamId`

Get full team details.

**Auth**: `userAuth` + `requireTeamMembership`

**Response (200):**

Returns the team document with populated owner and creator.

---

## GET `/api/teams/:teamId/workspace`

Get the full workspace data for a team (team + projects + recent activity).

**Auth**: `userAuth` + `requireTeamMembership`

---

## GET `/api/teams/:teamId/members`

List all team members.

**Auth**: `userAuth` + `requireTeamMembership`

**Response (200):**

```json
{
  "data": [
    {
      "_id": "...",
      "userId": {
        "_id": "...",
        "firstName": "Vineet",
        "lastName": "Chandel",
        "username": "vineetchandel",
        "photoUrl": { "url": "..." }
      },
      "role": "leader",
      "status": "active",
      "joinedAt": "2026-01-15T..."
    }
  ]
}
```

---

## POST `/api/teams/:teamId/leave`

Leave a team. Leaders cannot leave without transferring ownership first.

**Auth**: `userAuth` + `requireTeamMembership`

**Side effects:**

- Sets `TeamMember.status = "left"`
- Decrements `Team.memberCount`
- Removes user from general conversation
- If the user was an admin/leader, triggers the succession engine

**Response (200):**

```json
{
  "message": "You have left the team"
}
```

---

## PATCH `/api/teams/:teamId`

Update team settings.

**Auth**: `userAuth` + `requireTeamLeader`

**Request body:**

```json
{
  "name": "New Team Name",
  "description": "Updated description"
}
```

---

## PATCH `/api/teams/:teamId/archive`

Archive a team. Archived teams are read-only.

**Auth**: `userAuth` + `requireTeamLeader`

**Response (200):**

Sets `Team.status = "archived"`.

---

## DELETE `/api/teams/:teamId`

Permanently delete a team and all related data.

**Auth**: `userAuth` + `requireTeamLeader`

---

## POST `/api/teams/:teamId/invite`

Generate or regenerate an invite code.

**Auth**: `userAuth` + `requireTeamLeader`

**Response (200):**

```json
{
  "data": {
    "inviteCode": "abc123xyz",
    "inviteUrl": "https://codesarthi.in/invite/abc123xyz",
    "expiresAt": "2026-02-01T..."
  }
}
```

The invite code is generated using `nanoid`.

---

## DELETE `/api/teams/:teamId/members/:userId`

Remove a member from the team.

**Auth**: `userAuth` + `requireTeamLeader`

**Side effects:**

- Sets `TeamMember.status = "removed"`
- Decrements `Team.memberCount`
- Removes user from conversations
- Reassigns orphaned issues

---

## PATCH `/api/teams/:teamId/members/:userId/role`

Update a member's role.

**Auth**: `userAuth` + `requireTeamLeader`

**Request body:**

```json
{
  "role": "admin"
}
```

| Role | Description |
|------|-------------|
| `admin` | Can manage members (limited), create issues, manage projects |
| `member` | Can create issues, view team data |

Only the leader can change roles. The leader role cannot be assigned this way — use ownership transfer instead.

---

## POST `/api/teams/:teamId/transfer-ownership`

Transfer team ownership to another member.

**Auth**: `userAuth` + `requireTeamLeader`

**Request body:**

```json
{
  "newOwnerId": "user-id-here"
}
```

**Side effects:**

- Updates `Team.ownerId`
- Changes the new owner's `TeamMember.role` to `"leader"`
- Changes the old leader's role to `"admin"`

---

## POST `/api/teams/:teamId/logo/upload`

Upload a team logo image.

**Auth**: `userAuth` + `requireTeamLeader`

**Request**: `multipart/form-data` with `logo` field.

**Response (200):**

```json
{
  "data": {
    "logo": "https://res.cloudinary.com/..."
  }
}
```

Uploaded to Cloudinary.
