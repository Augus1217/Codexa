---
sidebar_position: 7
title: "Projects"
description: "API reference for project endpoints."
---

# API Reference — Projects

Endpoints for managing projects within teams.

## GET `/api/teams/:teamId/projects`

List all projects for a team.

**Auth**: `userAuth`, `teamMember`

---

## POST `/api/teams/:teamId/projects`

Create a new project in a team.

**Auth**: `userAuth`, `teamMember`

**Request body:**

```json
{
  "name": "Frontend V2",
  "description": "Rewrite the frontend in React 19",
  "status": "active"
}
```

---

## GET `/api/teams/:teamId/projects/:projectId`

Get project details.

**Auth**: `userAuth`, `teamMember`

---

## PATCH `/api/teams/:teamId/projects/:projectId`

Update a project's details.

**Auth**: `userAuth`, `teamMember` (Leader or Admin)

**Request body:**

```json
{
  "name": "Frontend V2.1",
  "status": "completed"
}
```

---

## DELETE `/api/teams/:teamId/projects/:projectId`

Delete a project and all its issues.

**Auth**: `userAuth`, `teamMember` (Leader only)

---

## POST `/api/teams/:teamId/projects/:projectId/notify-leader`

Notify the team leader that this project needs a GitHub repository connected.

**Auth**: `userAuth`, `teamMember`

---

## GET `/api/projects/public/:projectId`

Get details of a public project (accessible by anyone).

**Auth**: None

---

## GET `/api/projects/public`

List all public projects across the platform.

**Auth**: None
