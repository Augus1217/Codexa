---
sidebar_position: 8
title: "Issues"
description: "API reference for issue management."
---

# API Reference — Issues

Endpoints for managing issues, claims, comments, and AI description generation.

## Issue Management

### GET `/api/teams/:teamId/projects/:projectId/issues`

List all issues for a project.

**Auth**: `userAuth`, `teamMember`

---

### POST `/api/teams/:teamId/projects/:projectId/issues`

Create a new issue.

**Auth**: `userAuth`, `teamMember`

**Request body:**

```json
{
  "title": "Fix login bug",
  "description": "User cannot log in with correct credentials.",
  "type": "bug",
  "priority": "high",
  "deadline": "2026-03-01T00:00:00Z",
  "allocatedTime": 120
}
```

---

### GET `/api/teams/:teamId/issues/:issueId`

Get full issue details, including verification status.

**Auth**: `userAuth`, `teamMember` (or public if project is public)

---

### PATCH `/api/teams/:teamId/issues/:issueId`

Update an issue.

**Auth**: `userAuth`, `teamMember`

---

### DELETE `/api/teams/:teamId/issues/:issueId`

Delete an issue.

**Auth**: `userAuth`, `teamMember` (Leader or Admin only)

---

### PATCH `/api/teams/:teamId/issues/:issueId/archive`

Archive an issue (hides it from active boards).

**Auth**: `userAuth`, `teamMember` (Assignee, Leader, or Admin)

## Issue Assignment

### POST `/api/teams/:teamId/issues/:issueId/claim`

Claim an unassigned issue for yourself.

**Auth**: `userAuth`, `teamMember`

---

### POST `/api/teams/:teamId/issues/:issueId/unclaim`

Unclaim an issue you are assigned to.

**Auth**: `userAuth`, `teamMember`

---

### POST `/api/teams/:teamId/issues/:issueId/assign`

Assign an issue to a specific member.

**Auth**: `userAuth`, `teamMember` (Leader or Admin only)

**Request body:**

```json
{
  "assignedTo": "user-id-here"
}
```

## Issue Comments

### POST `/api/teams/:teamId/issues/:issueId/comments`

Add a comment to an issue.

**Auth**: `userAuth`, `teamMember`

**Request body:**

```json
{
  "content": "I'll start looking into this today."
}
```

---

### PATCH `/api/teams/:teamId/issues/:issueId/comments/:commentId`

Edit your comment.

**Auth**: `userAuth`, `teamMember`

---

### DELETE `/api/teams/:teamId/issues/:issueId/comments/:commentId`

Delete a comment.

**Auth**: `userAuth`, `teamMember` (Author, Leader, or Admin)

## AI Description Generator

### POST `/api/issues/generate-description`

Use AI to generate a detailed issue description from a brief title.

**Auth**: `userAuth`

**Request body:**

```json
{
  "title": "Implement password reset flow"
}
```

**Response (200):**

```json
{
  "description": "## Objective\nImplement a secure password reset flow...\n## Requirements\n- Send email with reset token..."
}
```
