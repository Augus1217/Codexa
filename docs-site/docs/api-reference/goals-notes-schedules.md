---
sidebar_position: 13
title: "Goals, Notes, Schedules"
description: "API reference for Dev Diary endpoints."
---

# API Reference — Goals, Notes, Schedules

Endpoints for managing personal productivity tools in the Dev Diary section.

## Goals

### POST `/api/goals`

Create a new goal.

**Auth**: `userAuth`

**Request body:**

```json
{
  "title": "Learn Rust",
  "description": "Complete the Rust Book",
  "targetDate": "2026-12-31T00:00:00Z"
}
```

---

### GET `/api/goals`

List all goals.

**Auth**: `userAuth`

---

### GET `/api/goals/:id`

Get goal details.

**Auth**: `userAuth`

---

### PUT `/api/goals/:id`

Update a goal.

**Auth**: `userAuth`

---

### DELETE `/api/goals/:id`

Delete a goal.

**Auth**: `userAuth`

## Notes and Folders

### POST `/api/folders`

Create a new folder for notes.

**Auth**: `userAuth`

**Request body:**

```json
{
  "name": "Architecture Ideas"
}
```

---

### GET `/api/folders`

List all folders.

**Auth**: `userAuth`

---

### PUT `/api/folders/:id`

Rename a folder.

**Auth**: `userAuth`

---

### DELETE `/api/folders/:id`

Delete a folder (and cascade delete its notes).

**Auth**: `userAuth`

---

### POST `/api/notes`

Create a new block-based note.

**Auth**: `userAuth`

**Request body:**

```json
{
  "title": "WebSocket vs Server-Sent Events",
  "content": "...",
  "folder": "folder-id"
}
```

---

### GET `/api/notes`

List all notes.

**Auth**: `userAuth`

---

### GET `/api/notes/:id`

Get note details.

**Auth**: `userAuth`

---

### PUT `/api/notes/:id`

Update a note.

**Auth**: `userAuth`

---

### DELETE `/api/notes/:id`

Delete a note.

**Auth**: `userAuth`

## Schedules

### POST `/api/schedules`

Create a scheduled event.

**Auth**: `userAuth`

**Request body:**

```json
{
  "title": "Team Sync",
  "description": "Weekly alignment",
  "date": "2026-05-10",
  "startTime": "10:00",
  "endTime": "11:00",
  "color": "blue"
}
```

---

### GET `/api/schedules`

List all schedules.

**Auth**: `userAuth`

---

### GET `/api/schedules/:id`

Get schedule details.

**Auth**: `userAuth`

---

### PUT `/api/schedules/:id`

Update a schedule.

**Auth**: `userAuth`

---

### DELETE `/api/schedules/:id`

Delete a schedule.

**Auth**: `userAuth`
