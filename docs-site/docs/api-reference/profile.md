---
sidebar_position: 3
title: "Profile"
description: "API reference for user profile endpoints."
---

# API Reference — Profile

Endpoints for viewing and updating user profiles.

## GET `/api/profile/me`

Get the current user's full profile.

**Auth**: `userAuth`

**Response (200):**

```json
{
  "data": {
    "_id": "...",
    "gmail": "vineet@example.com",
    "firstName": "Vineet",
    "lastName": "Chandel",
    "username": "vineetchandel",
    "skills": ["React", "Node.js"],
    "about": "Full-stack developer",
    "photoUrl": { "url": "https://res.cloudinary.com/..." },
    "isVerified": true,
    "tier": "Saarthi Free",
    "isAdmin": false
  }
}
```

---

## GET `/api/profile/update-identity`

Get identity fields for the profile edit form.

**Auth**: `userAuth`

---

## PATCH `/api/profile/update-identity`

Update profile identity fields.

**Auth**: `userAuth`

**Request body:**

```json
{
  "firstName": "Vineet",
  "lastName": "Chandel",
  "about": "Building cool stuff",
  "skills": ["React", "Node.js", "MongoDB"],
  "collegeName": "IIT Delhi",
  "linkedIn": "https://linkedin.com/in/vineetchandel",
  "github": "https://github.com/vineetchandel",
  "portfolio": "https://vineetchandel.dev"
}
```

---

## POST `/api/profile/others`

View another user's public profile.

**Auth**: None

**Request body:**

```json
{
  "username": "johndoe"
}
```

---

## GET `/api/users/me/activity-feed`

Get the current user's activity feed.

**Auth**: `userAuth`

---

## POST `/api/profile/me/delete`

Initiate account deletion. Sends a confirmation email.

**Auth**: `userAuth`

---

## DELETE `/api/profile/me/delete`

Confirm and execute account deletion.

**Auth**: `userAuth`

---

## POST `/api/profile-pic/upload`

Upload a profile picture.

**Auth**: `userAuth`

**Request**: `multipart/form-data` with `profilePic` field.

Uploaded to Cloudinary. Returns the new photo URL.

---

## POST `/api/profile-pic/remove`

Remove the current profile picture.

**Auth**: `userAuth`
