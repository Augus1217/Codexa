---
sidebar_position: 2
title: "AI Resume Pipeline"
description: "How to run the 6-stage AI resume analysis and improvement pipeline."
---

# AI Resume Pipeline

The AI resume pipeline analyzes your resume across 6 stages, from initial audit to career growth plan. Each stage uses Groq (LLaMA) to provide targeted feedback.

## Pipeline overview

```mermaid
graph LR
    A["0. Audit"] --> B["1. Strategy"]
    B --> C["2. Rewrite"]
    C --> D["3. Coherence"]
    D --> E["4. Skill Gap"]
    E --> F["5. Growth"]
```

Run stages sequentially for the best results. Each stage builds on the previous one.

## Stage 0: Audit

Initial resume analysis — identifies strengths, weaknesses, and improvement areas.

```bash
POST /api/resume/audit
Body: { "resume": { ... } }
```

Returns: overall score, section-by-section feedback, critical issues.

## Stage 1: Strategy

Strategic improvement plan based on the audit results.

```bash
POST /api/resume/strategy
Body: { "resume": { ... }, "targetRole": "Senior Frontend Developer" }
```

Returns: prioritized action items, positioning recommendations.

## Stage 2: Rewrite

Section-by-section AI rewrite. Run one at a time:

```bash
POST /api/resume/rewrite/summary
POST /api/resume/rewrite/experience
POST /api/resume/rewrite/projects
POST /api/resume/rewrite/skills
```

Each returns an improved version of that section.

## Stage 3: Coherence

Cross-section consistency check — ensures your summary, experience, skills, and projects tell a coherent story.

```bash
POST /api/resume/coherence
Body: { "resume": { ... } }
```

Returns: inconsistencies found, alignment score, fix suggestions.

## Stage 4: Skill gap

Gap analysis against your target role.

```bash
POST /api/resume/skillgap
Body: { "resume": { ... }, "targetRole": "..." }
```

Returns: missing skills, skill level mismatches, learning recommendations.

## Stage 5: Growth

Career roadmap and growth plan.

```bash
POST /api/resume/growth
Body: { "resume": { ... }, "targetRole": "..." }
```

Returns: 30/60/90 day plan, skill acquisition roadmap, project suggestions.

## AI content generators

In addition to the pipeline, you can generate individual content:

| Endpoint | Purpose |
|----------|---------|
| `POST /api/generate-summary` | Generate professional summary |
| `POST /api/generate-skills` | Generate skills list for a role |
| `POST /api/generate-exp-pointer` | Generate experience bullet points |
| `POST /api/generate-edu-pointer` | Generate education bullet points |
| `POST /api/generate-project-pointer` | Generate project bullet points |
| `POST /api/improve-pointer` | Improve an existing bullet point |
| `POST /api/resume/generate-jd` | Generate job description |

All generators use Groq (LLaMA) and are rate-limited.
