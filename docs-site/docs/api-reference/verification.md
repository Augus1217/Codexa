---
sidebar_position: 9
title: "Verification"
description: "API reference for verification contracts and evidence submission."
---

# API Reference — Verification

Endpoints for the AI verification pipeline: generating contracts, managing contracts, and submitting evidence.

## Verification Contracts

### GET `/api/teams/:teamId/issues/:issueId/verification-contract`

Get the latest active verification contract for an issue.

**Auth**: `userAuth`, `teamMember`

---

### GET `/api/teams/:teamId/issues/:issueId/verification-contract/versions`

Get all historical versions of the verification contract.

**Auth**: `userAuth`, `teamMember`

---

### POST `/api/teams/:teamId/issues/:issueId/verification-contract`

Trigger AI generation of a verification contract via BullMQ.

**Auth**: `userAuth`, `teamMember`

**Response (202):**

```json
{
  "message": "Contract generation started",
  "generationId": "gen-12345"
}
```

Progress is broadcast via WebSocket `verification:generation:stage` events.

---

### POST `/api/teams/:teamId/issues/:issueId/verification-contract/manual`

Create a verification contract manually.

**Auth**: `userAuth`, `teamMember`

**Request body:**

```json
{
  "requirements": ["Must have auth"],
  "checkpoints": [
    { "description": "Login returns 200", "priority": "CRITICAL" }
  ]
}
```

---

### PATCH `/api/teams/:teamId/issues/:issueId/verification-contract`

Edit a contract (creates a new version).

**Auth**: `userAuth`, `teamMember`

---

### POST `/api/teams/:teamId/issues/:issueId/verification-contract/approve`

Approve the contract. Must be approved before evidence can be submitted.

**Auth**: `userAuth`, `teamMember` (Leader or Admin)

---

### POST `/api/teams/:teamId/issues/:issueId/verification-contract/regenerate`

Regenerate a contract if the issue scope changed.

**Auth**: `userAuth`, `teamMember`

---

### DELETE `/api/teams/:teamId/issues/:issueId/verification-contract`

Delete the current verification contract.

**Auth**: `userAuth`, `teamMember`

## Evidence Submission

### POST `/api/teams/:teamId/issues/:issueId/evidence`

Submit evidence for verification. Triggers the 3-agent Pramana pipeline via BullMQ.

**Auth**: `userAuth`, `teamMember`

**Response (202):**

```json
{
  "message": "Evidence submitted. Verification pipeline started.",
  "submissionId": "..."
}
```

---

### GET `/api/teams/:teamId/issues/:issueId/evidence`

List all evidence submissions and their outcomes for this issue.

**Auth**: `userAuth`, `teamMember`

---

### GET `/api/teams/:teamId/issues/:issueId/evidence/:submissionId`

Get details of a specific evidence submission.

**Auth**: `userAuth`, `teamMember`

---

### POST `/api/teams/:teamId/issues/:issueId/evidence/:submissionId/resolve`

Manually resolve a `NEEDS_HUMAN_REVIEW` verdict.

**Auth**: `userAuth`, `teamMember` (Leader or Admin)

**Request body:**

```json
{
  "decision": "approved", // or "rejected"
  "notes": "Looks good enough."
}
```

## Verification Results

### GET `/api/teams/:teamId/issues/:issueId/verification`

Get the latest `VerificationResult` for the issue. Includes the final verdict, confidence score, and detailed per-checkpoint reasoning from the Judge agent.

**Auth**: `userAuth`, `teamMember`
