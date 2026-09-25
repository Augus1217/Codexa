---
sidebar_position: 11
title: "Resume"
description: "API reference for resume builder and AI analysis endpoints."
---

# API Reference — Resume

Endpoints for building, managing, and analyzing resumes using the CodeSarthi builder and AI pipeline.

## Resume Builder

### GET `/api/build-resume/get-resume`

Get the current user's resume data.

**Auth**: `userAuth`

---

### GET `/api/build-resume/get-resume/:username`

Get another user's public resume.

**Auth**: None

---

### Save Endpoints

All save endpoints expect a partial update for that specific section.

**Auth**: `userAuth` for all.

- `POST /api/build-resume/header-info-save`
- `POST /api/build-resume/summary-body`
- `POST /api/build-resume/skills-info-save`
- `POST /api/build-resume/experience-info-save`
- `POST /api/build-resume/project-info-save`
- `POST /api/build-resume/education-info-save`
- `POST /api/build-resume/certifications-info-save`
- `POST /api/build-resume/achievements-info-save`
- `POST /api/build-resume/languages-info-save`

## AI Content Generation

These endpoints use Groq (LLaMA) to generate resume content.

**Auth**: `userAuth` for all. Rate limits apply.

### POST `/api/generate-summary`

Generate a professional summary.

```json
{
  "skills": ["React", "Node"],
  "experience": [{ "role": "Dev", "duration": "2y" }]
}
```

---

### POST `/api/generate-skills`

Generate relevant skills for a target role.

```json
{
  "role": "Frontend Developer",
  "experience": "3 years"
}
```

---

### POST `/api/generate-exp-pointer`

Generate experience bullet points.

```json
{
  "role": "Frontend Developer",
  "company": "Acme Corp"
}
```

---

### POST `/api/generate-edu-pointer`

Generate education bullet points.

```json
{
  "degree": "B.Tech Computer Science"
}
```

---

### POST `/api/generate-project-pointer`

Generate project bullet points.

```json
{
  "name": "E-commerce App",
  "techStack": ["React", "Stripe"]
}
```

---

### POST `/api/improve-pointer`

Improve an existing bullet point.

```json
{
  "pointer": "Fixed bugs in the UI"
}
```

## AI Resume Pipeline

These endpoints run the 6-stage AI analysis pipeline.

**Auth**: `userAuth` for all.

### POST `/api/resume/audit`

Stage 0: Initial audit and scoring.

---

### POST `/api/resume/strategy`

Stage 1: Strategy and action plan based on target role.

---

### POST `/api/resume/rewrite/:section`

Stage 2: Section rewrite. `section` can be `summary`, `experience`, `projects`, or `skills`.

---

### POST `/api/resume/coherence`

Stage 3: Cross-section coherence check.

---

### POST `/api/resume/skillgap`

Stage 4: Skill gap analysis against a target role.

---

### POST `/api/resume/growth`

Stage 5: Career growth roadmap.
