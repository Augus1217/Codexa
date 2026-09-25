---
sidebar_position: 5
title: "Submit Evidence"
description: "How to submit code evidence for AI verification and read the verdict."
---

# Submit Evidence

After completing work on an issue, submit evidence so the 3-agent Pramana pipeline can verify your work against the verification contract.

## Prerequisites

1. The issue has an **approved** verification contract
2. A GitHub repository is **connected** to the project
3. You have **commits** linked to the issue

## Submit evidence

1. Open the issue.
2. Click **Submit Evidence**.
3. The system automatically collects your GitHub activity and runs verification.

```bash
POST /api/teams/:teamId/issues/:issueId/evidence
```

**Response**: `202 Accepted` — verification runs asynchronously.

## What gets collected

The evidence package service (`evidencePackageService.js`) fetches from GitHub:

| Data | Source | Purpose |
|------|--------|---------|
| Commits | GitHub Commits API | What code was changed |
| Diffs | GitHub Compare API | Exact line-by-line changes |
| PR reviews | GitHub PR Review API | Peer review signals |
| CI status | GitHub Actions API | Test pass/fail |

## Verification process

After submission, the issue goes through these states:

```
SUBMITTED → COLLECTING_EVIDENCE → ANALYZING → [result]
```

The 3-agent pipeline runs:
1. **Claimant** builds the case that your work satisfies each checkpoint
2. **Skeptic** independently finds evidence against each checkpoint
3. **Judge** resolves disagreements and delivers the verdict

See [Verification Pipeline](../architecture/verification-pipeline.md) for the full technical explanation.

## Read the verdict

```bash
GET /api/teams/:teamId/issues/:issueId/verification
```

Returns the latest `VerificationResult` with:

| Field | Description |
|-------|-------------|
| `verdict` | `VERIFIED`, `PARTIALLY_VERIFIED`, `NOT_VERIFIED`, `NEEDS_HUMAN_REVIEW`, `FAILED` |
| `confidence` | 0–100 confidence score |
| `checkpointVerdicts[]` | Per-checkpoint decisions with reasoning |
| `stats` | Aggregate statistics |
| `qualityMetrics` | Code quality indicators |
| `pipelineDurationMs` | Total processing time |

### Per-checkpoint verdict

Each checkpoint in the contract gets an individual verdict:

```json
{
  "checkpoint_id": "cp-1",
  "description": "Login endpoint returns JWT",
  "priority": "CRITICAL",
  "claimant_decision": "SATISFIED",
  "skeptic_decision": "DISPUTED",
  "judge_decision": "VERIFIED",
  "reasoning": "Claimant's evidence is stronger — JWT generation confirmed in auth controller."
}
```

## Human review

If the verdict is `NEEDS_HUMAN_REVIEW`, a team leader or admin must resolve it:

```bash
POST /api/teams/:teamId/issues/:issueId/evidence/:submissionId/resolve
Body: { "decision": "approved" }  // or "rejected"
```

## View submission history

```bash
# List all submissions
GET /api/teams/:teamId/issues/:issueId/evidence

# Get specific submission
GET /api/teams/:teamId/issues/:issueId/evidence/:submissionId
```

## Resubmit

If the verdict was `NOT_VERIFIED` or `PARTIALLY_VERIFIED`:

1. Address the gaps identified in the checkpoint verdicts
2. Make additional commits
3. Submit evidence again — a new verification run starts

Each run creates an **immutable** `VerificationResult`. Previous results are never modified, providing a complete audit trail.
