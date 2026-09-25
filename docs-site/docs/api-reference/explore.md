---
sidebar_position: 14
title: "Explore"
description: "API reference for the global explore and search endpoints."
---

# API Reference — Explore

Endpoints for discovering developers, public projects, and platform-wide metrics.

## GET `/api/explore/developers`

List developers for discovery. Supports pagination and filtering.

**Auth**: None (Public)

**Query parameters:**
- `page`: Page number (default: 1)
- `limit`: Results per page (default: 10)
- `skill`: Filter by specific skill
- `sort`: `activity`, `joined`

---

## GET `/api/explore/leaderboard`

Get the top developers ranked by platform activity (issues completed, connections, verified tasks).

**Auth**: None (Public)

---

## GET `/api/explore/projects`

List public projects across all teams.

**Auth**: None (Public)

**Query parameters:**
- `page`: Page number
- `limit`: Results per page
- `sort`: `newest`, `popular`

---

## GET `/api/explore/search`

Global search across users, teams, and public projects.

**Auth**: None (Public)

**Query parameters:**
- `q`: Search query string

**Response:**
```json
{
  "users": [...],
  "projects": [...],
  "teams": [...]
}
```

---

## GET `/api/explore/metrics`

Get platform-wide statistics for the explore dashboard.

**Auth**: None (Public)

**Response:**
```json
{
  "totalDevelopers": 1542,
  "totalProjects": 340,
  "verifiedIssues": 8900
}
```
