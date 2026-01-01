# Nudge API Documentation

## This is the task 2 of the DeepThought CultureTech Ventures Private Limited

## Overview

The **Nudge API** allows users to create, manage, and publish nudges related to an **event**.

This API supports full **CRUD (Create, Read, Update, Delete)** operations for nudges.

---

## Key Features

- Create nudges for events
- Upload a cover image for the nudge
- Schedule nudges with date and time
- Add description, icon, and one-line invitation
- Preview and publish nudges
- Retrieve nudges for display at the end of an event

---

## Base URL

```
https://api.example.com/api/v3/app
```

---

## Authentication

All endpoints require authentication using a Bearer Token.

```
Authorization: Bearer <access_token>
```

---

## Nudge Object Data Model

```json
{
  "id": "string",
  "type": "string",
  "tagId": "string",
  "title": "string",
  "description": "string",
  "coverImageUrl": "string",
  "schedule": "ISO-8601 timestamp",
  "icon": "string",
  "invitationText": "string",
  "status": "draft | published",
  "createdAt": "ISO-8601 timestamp",
  "updatedAt": "ISO-8601 timestamp"
}
```

---

## Field Descriptions

| Field | Type | Description |
|------|------|-------------|
| id | string | Unique identifier |
| type | string | event |
| tagId | string | Tagged event ID |
| title | string | Nudge title (max 60 chars) |
| description | string | Nudge description |
| coverImageUrl | string | Cover image URL |
| schedule | string | Schedule |
| icon | string | Minimized icon |
| invitationText | string | One-line invitation |
| status | string | draft or published |

---

## API Endpoints

### Create a Nudge

**POST** `/nudges`

```json
{
  "type": "event",
  "tagId": "event_123",
  "title": "Workshop on Reflections",
  "description": "A workshop focused on personal reflections.",
  "coverImageUrl": "https://cdn.example.com/image.png",
  "schedule": "2026-01-01T17:53:07+0000",
  "icon": "reflection_icon",
  "invitationText": "Swipe right to check it out."
}
```

---

### Get All Nudges

**GET** `/nudges`

---

### Get Nudge by ID

**GET** `/nudges/{nudgeId}`

---

### Update a Nudge

**PUT** `/nudges/{nudgeId}`

---

### Publish a Nudge

**PATCH** `/nudges/{nudgeId}/publish`

---

### Delete a Nudge

**DELETE** `/nudges/{nudgeId}`

---

## Error Handling

```json
{
  "error": "Invalid request",
  "message": "Title exceeds 60 characters"
}
```

---

## Status Codes

| Code | Meaning |
|------|--------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 404 | Not Found |
| 500 | Server Error |

---

## Notes

- Draft nudges are not visible to end users
- Published nudges appear at the end of tagged content