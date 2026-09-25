---
sidebar_position: 2
title: "Authentication"
description: "API reference for authentication endpoints."
---

# API Reference — Authentication

Endpoints for user registration, login, email verification, and password management.

## POST `/api/auth/check-username`

Check if a username is available.

**Auth**: None

**Request body:**

```json
{
  "username": "vineet"
}
```

**Response (200):**

```json
{
  "available": true
}
```

---

## POST `/api/auth/signup`

Create a new account with email and password.

**Auth**: None

**Request body:**

```json
{
  "gmail": "vineet@example.com",
  "password": "SecureP@ss123",
  "firstName": "Vineet",
  "lastName": "Chandel",
  "username": "vineetchandel",
  "termsAccepted": true
}
```

**Validation rules:**

| Field | Rules |
|-------|-------|
| `gmail` | Required, valid email, max 254 chars, unique |
| `password` | Required, min 8 chars (hashed with bcryptjs, 10 rounds) |
| `firstName` | Required, 4–50 chars |
| `lastName` | Required, 4–50 chars |
| `username` | Required, unique, lowercase |
| `termsAccepted` | Required, must be `true` |

**Response (200):**

Sets `token` cookie (httpOnly, 1-day expiry). Returns user object.

```json
{
  "message": "user created",
  "data": {
    "_id": "...",
    "gmail": "vineet@example.com",
    "firstName": "Vineet",
    "lastName": "Chandel",
    "username": "vineetchandel",
    "isVerified": false,
    "tier": "Saarthi Free"
  }
}
```

---

## POST `/api/auth/signin`

Log in with email and password.

**Auth**: None

**Request body:**

```json
{
  "gmail": "vineet@example.com",
  "password": "SecureP@ss123"
}
```

**Response (200):**

Sets `token` cookie. Returns user object.

**Error responses:**

| Status | Message |
|--------|---------|
| `400` | "Invalid credentials" |
| `404` | "User not found" |

---

## POST `/api/auth/signout`

Clear the auth cookie.

**Auth**: None

**Response (200):**

Clears the `token` cookie.

```json
{
  "message": "Signed out successfully"
}
```

---

## GET `/login/google`

Initiate Google OAuth flow. Redirects to Google consent screen.

**Auth**: None

**Response**: `302` redirect to Google OAuth URL.

Sets a CSRF `state` cookie for validation on callback.

---

## GET `/login/google/callback`

Google OAuth callback. Handles the authorization code exchange.

**Auth**: None (called by Google)

**Query parameters:**

| Parameter | Description |
|-----------|-------------|
| `code` | Authorization code from Google |
| `state` | CSRF state token |

**Response:**

- **Existing user**: `302` → `AT_FRONT/app` + sets `token` cookie
- **New user**: `302` → `AT_FRONT/complete-profile` + sets `google_signup` cookie (10 min)

---

## POST `/api/auth/complete-profile`

Complete profile after Google OAuth signup. Called when a new Google user needs to choose a username.

**Auth**: None (uses `google_signup` cookie)

**Request body:**

```json
{
  "username": "vineetchandel",
  "password": "SecureP@ss123"
}
```

**Response (200):**

Sets `token` cookie. Returns user object.

---

## GET `/api/auth/verify-email`

Send a 6-digit OTP to the user's email for verification.

**Auth**: `userAuth`

**Response (200):**

```json
{
  "message": "OTP sent to your email"
}
```

The OTP is stored in Redis with a 5-minute TTL. Sent via Resend email service.

---

## POST `/api/auth/verify-email`

Verify the email OTP.

**Auth**: `userAuth`

**Request body:**

```json
{
  "otp": "123456"
}
```

**Response (200):**

```json
{
  "message": "Email verified successfully"
}
```

Sets `User.isVerified = true`.

---

## PATCH `/api/auth/reset-password`

Reset password while logged in.

**Auth**: `userAuth`

**Request body:**

```json
{
  "oldPassword": "OldP@ss123",
  "newPassword": "NewP@ss456"
}
```

**Response (200):**

```json
{
  "message": "Password updated successfully"
}
```

---

## POST `/api/auth/forgot-password`

Request a password reset email.

**Auth**: None

**Request body:**

```json
{
  "gmail": "vineet@example.com"
}
```

**Response (200):**

```json
{
  "message": "Password reset email sent"
}
```

Sends an email with a reset link containing a signed token.

---

## POST `/api/auth/forgot-password/:token`

Validate a password reset token.

**Auth**: None

**Response (200):**

```json
{
  "message": "Token is valid"
}
```

---

## PATCH `/api/auth/forgot-password/:token`

Set a new password using the reset token.

**Auth**: None

**Request body:**

```json
{
  "newPassword": "NewP@ss456"
}
```

**Response (200):**

```json
{
  "message": "Password reset successfully"
}
```
