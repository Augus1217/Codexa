---
sidebar_position: 2
title: "Manage Team Members"
description: "How to invite members, assign roles, handle succession, and remove members."
---

# Manage Team Members

This guide covers team membership management: invitations, role assignment, ownership transfer, and what happens when members leave.

## Roles

| Role | Manage members | Delete team | Transfer ownership | Manage projects | Create issues |
|------|:-:|:-:|:-:|:-:|:-:|
| **Leader** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Admin** | ✅ (limited) | ❌ | ❌ | ✅ | ✅ |
| **Member** | ❌ | ❌ | ❌ | ✅ | ✅ |

Each team has exactly one leader.

## Invite members

1. Navigate to your team dashboard.
2. Click **Invite Members** → **Generate Invite Link**.
3. Share the generated link: `https://codesarthi.in/invite/<code>`

```bash
# API
POST /api/teams/:teamId/invite
# Returns: { inviteCode, inviteUrl, expiresAt }
```

The invite code is generated with `nanoid`. You can regenerate it at any time — this invalidates the previous link.

## Change a member's role

Only the leader can change roles.

1. Go to **Team Settings** → **Members**.
2. Click the role dropdown next to a member.
3. Select `admin` or `member`.

```bash
PATCH /api/teams/:teamId/members/:userId/role
Body: { "role": "admin" }
```

You cannot assign the `leader` role this way — use ownership transfer instead.

## Transfer ownership

1. Go to **Team Settings** → **Transfer Ownership**.
2. Select the new leader.
3. Confirm the transfer.

```bash
POST /api/teams/:teamId/transfer-ownership
Body: { "newOwnerId": "user-id" }
```

After transfer:
- New member becomes `leader`
- Old leader becomes `admin`
- `Team.ownerId` is updated

## Remove a member

1. Go to **Team Settings** → **Members**.
2. Click **Remove** next to the member.

```bash
DELETE /api/teams/:teamId/members/:userId
```

Side effects:
- `TeamMember.status` → `"removed"`
- `Team.memberCount` decremented
- User removed from team conversations
- Orphaned issues reassigned to the leader

## Leave a team

Any member can leave voluntarily:

```bash
POST /api/teams/:teamId/leave
```

**Leaders cannot leave** without transferring ownership first.

## Succession engine

When a leader or admin leaves (voluntarily or removed), the succession engine kicks in.

**File**: `services/teamSuccession.js` + `utils/successionEngine.js`

### Leader departure

1. Find the most senior active admin (by join date)
2. Promote them to leader
3. If no admins exist, promote the most senior active member
4. Send `SUCCESSION_NOTIFICATION` email via outbox

### Admin departure

1. Reassign their issues to the team leader
2. Send `ADMIN_FALLBACK_NOTIFICATION` email to the team owner

```mermaid
graph TD
    A["Leader leaves"] --> B{"Active admins?"}
    B -->|Yes| C["Promote senior admin → leader"]
    B -->|No| D{"Active members?"}
    D -->|Yes| E["Promote senior member → leader"]
    D -->|No| F["Team has no leader<br/>(edge case)"]
    C --> G["Email: SUCCESSION_NOTIFICATION"]
    E --> G

    H["Admin leaves"] --> I["Reassign issues → leader"]
    I --> J["Email: ADMIN_FALLBACK_NOTIFICATION"]
```
