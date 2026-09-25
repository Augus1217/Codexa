---
sidebar_position: 9
title: "Personal Projects"
description: "How to manage standalone projects outside of a team structure."
---

# Personal Projects

Not all work belongs to a team. You can create Personal Projects to manage your own repositories, use the AI verification pipeline for solo work, and showcase your side projects on your profile.

## Create a personal project

Personal projects behave identically to team projects, but lack the team-level RBAC (you are the sole owner).

```bash
POST /api/personal-projects
Body: {
  "name": "My Portfolio v3",
  "description": "Next.js migration",
  "isPublic": true
}
```

## Connect a repository

Connect your GitHub repository to enable evidence collection:

```bash
POST /api/personal-projects/:projectId/github/repository
Body: { "repositoryId": "..." }
```

## Feature parity

Personal projects support almost all features of Team projects:
- Issue creation and tracking
- AI verification contracts (Pramana pipeline)
- GitHub sync and evidence collection
- Public visibility toggles

Features **not** supported:
- Member roles (no Admin/Leader distinction)
- Assignment (all issues are yours)
- Succession engine

## Managing personal projects

```bash
# List your personal projects
GET /api/personal-projects

# Update project
PATCH /api/personal-projects/:projectId

# Delete project
DELETE /api/personal-projects/:projectId
```

## Showcase on your profile

If you set `isPublic: true`, the project will appear on your public developer profile and in the global Explore feed, allowing other developers to discover your solo work.
