---
sidebar_position: 8
title: "Announcements"
description: "How to broadcast messages to your entire team."
---

# Announcements

Announcements are a way for team leaders to broadcast important messages to the entire team. They appear prominently on the team dashboard.

## Create an announcement

Only team leaders and admins can create announcements.

1. Go to the team dashboard.
2. Click **Create Announcement**.
3. Write your message.

```bash
POST /api/teams/:teamId/announcements
Body: {
  "content": "Platform migration starts on Friday at 9 PM UTC.",
  "type": "info"
}
```

### Announcement types

| Type | Intended use |
|------|-------------|
| `info` | General updates |
| `important` | Urgent messages requiring attention |
| `success` | Milestones and achievements |
| `warning` | Approaching deadlines or risks |

## View announcements

All team members can view announcements. They are returned in descending order by creation date.

```bash
GET /api/teams/:teamId/announcements
```

## Delete an announcement

```bash
DELETE /api/teams/:teamId/announcements/:id
```
