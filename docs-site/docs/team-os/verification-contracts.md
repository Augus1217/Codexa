---
sidebar_position: 4
title: "Verification Contracts"
description: "How to generate, edit, and approve AI verification contracts."
---

# Verification Contracts

A verification contract defines what "done" means for an issue. The AI generates checkpoints, subtasks, and effort estimates. When evidence is submitted, the 3-agent pipeline evaluates against these checkpoints.

## Generate a contract

1. Open an issue in your project.
2. Click **Generate Contract**.
3. Wait for the 5-stage generation pipeline (progress shown in real-time via WebSocket).

```bash
POST /api/teams/:teamId/issues/:issueId/verification-contract
```

### Generation stages

| Stage | What happens |
|-------|-------------|
| `issue_analysis` | Analyze issue title, description, type, priority |
| `repository_analysis` | Analyze linked GitHub repo structure |
| `subtask_generation` | Break the issue into discrete subtasks |
| `effort_estimation` | Estimate time per subtask (in minutes) |
| `contract_assembly` | Assemble final contract with checkpoints and edge cases |

Real-time progress is broadcast via WebSocket `verification:generation:stage` events.

## Contract structure

A generated contract contains:

| Field | Description |
|-------|-------------|
| `requirements[]` | High-level requirements derived from the issue |
| `checkpoints[]` | Specific verifiable conditions (each with a priority) |
| `subtasks[]` | Granular work items with effort estimates |
| `totalEstimatedMinutes` | Sum of all subtask estimates |
| `readinessScore` | AI confidence in the contract quality (0–100) |

### Checkpoint priorities

| Priority | Weight | Meaning |
|----------|--------|---------|
| `CRITICAL` / `Required` | 5× | Must pass for verification. Failure → `NOT_VERIFIED` |
| `HIGH` | 3× | Strongly expected. Failure significantly impacts verdict |
| `NORMAL` | 1× | Standard expectation |
| `OPTIONAL` / `Suggested` | 0.5× | Nice to have. Failure has minimal impact |

## Create a manual contract

If you prefer to define checkpoints manually:

```bash
POST /api/teams/:teamId/issues/:issueId/verification-contract/manual
Body: {
  "requirements": ["Implement login flow"],
  "checkpoints": [
    { "description": "Login endpoint returns JWT", "priority": "CRITICAL" },
    { "description": "Password is hashed with bcrypt", "priority": "HIGH" }
  ]
}
```

## Edit a contract

```bash
PATCH /api/teams/:teamId/issues/:issueId/verification-contract
Body: {
  "checkpoints": [...]
}
```

Editing creates a new version. Previous versions are preserved for audit.

## View contract versions

```bash
GET /api/teams/:teamId/issues/:issueId/verification-contract/versions
```

Returns all versions of the contract, ordered by version number.

## Approve a contract

Before evidence can be submitted, the contract must be approved:

```bash
POST /api/teams/:teamId/issues/:issueId/verification-contract/approve
```

Sets `VerificationContract.status = "approved"`.

## Regenerate a contract

If the issue scope changed:

```bash
POST /api/teams/:teamId/issues/:issueId/verification-contract/regenerate
```

Creates a new version with updated checkpoints.

## Delete a contract

```bash
DELETE /api/teams/:teamId/issues/:issueId/verification-contract
```
