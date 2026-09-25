---
sidebar_position: 1
title: "Build Your Resume"
description: "Tutorial: create a professional resume using the CodeSarthi resume builder."
---

# Build Your Resume

This tutorial walks you through creating a complete professional resume using the CodeSarthi resume builder. You can then analyze and improve it with AI.

## Open the resume builder

1. Navigate to **Career** → **Build Resume** in the sidebar.
2. The builder uses a step-by-step wizard with 9 sections.

## Sections

Fill in each section. Each saves independently:

### 1. Header info

```bash
POST /api/build-resume/header-info-save
Body: { "name": "...", "email": "...", "phone": "...", "location": "...", "linkedin": "...", "github": "..." }
```

### 2. Summary

```bash
POST /api/build-resume/summary-body
Body: { "summaryBody": "Full-stack developer with 3 years..." }
```

Use **Generate Summary** to let AI write it:

```bash
POST /api/generate-summary
Body: { "skills": [...], "experience": [...] }
```

### 3. Skills

```bash
POST /api/build-resume/skills-info-save
Body: { "skills": [{ "name": "React", "level": "advanced" }] }
```

AI skill generation:

```bash
POST /api/generate-skills
Body: { "role": "Frontend Developer", "experience": "3 years" }
```

### 4. Experience

```bash
POST /api/build-resume/experience-info-save
Body: { "experience": [{ "company": "...", "role": "...", "duration": "...", "pointers": ["..."] }] }
```

AI bullet point generation:

```bash
POST /api/generate-exp-pointer
Body: { "role": "Frontend Developer", "company": "Acme Corp" }
```

### 5. Projects

```bash
POST /api/build-resume/project-info-save
Body: { "projects": [{ "name": "...", "description": "...", "techStack": [...], "pointers": ["..."] }] }
```

### 6. Education

```bash
POST /api/build-resume/education-info-save
Body: { "education": [{ "institution": "...", "degree": "...", "year": "..." }] }
```

### 7. Certifications

```bash
POST /api/build-resume/certifications-info-save
Body: { "certifications": [{ "name": "...", "issuer": "...", "date": "..." }] }
```

### 8. Achievements

```bash
POST /api/build-resume/achievements-info-save
Body: { "achievements": [{ "title": "...", "description": "..." }] }
```

### 9. Languages

```bash
POST /api/build-resume/languages-info-save
Body: { "languages": [{ "name": "English", "proficiency": "native" }] }
```

## View your resume

```bash
GET /api/build-resume/get-resume
```

## Share your resume

Your resume is publicly accessible at:

```bash
GET /api/build-resume/get-resume/:username
```

## Export as PDF

The frontend uses `jsPDF` + `html2canvas` + `react-to-print` to generate a downloadable PDF from the resume view.

## What's next

- [AI Resume Pipeline](./ai-resume-pipeline.md) — run the 6-stage AI analysis
- [Career Intelligence](./career-intelligence.md) — get career scoring and insights
