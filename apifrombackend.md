# Torchbearer API Documentation

Welcome to the Torchbearer API documentation. This document provides a comprehensive reference for all endpoints available for the mobile application and administrative integrations, including expected request and response formats.

---

## 🔐 1. Authentication

### App User Login
Authenticate a learner and receive a Sanctum token.
- **URL**: `/api/app-user/login`
- **Method**: `POST`
- **Request Body**:
  ```json
  {
    "email": "learner@example.com",
    "password": "password123"
  }
  ```
- **Success Response** (200 OK):
  ```json
  {
    "success": true,
    "token": "3|AbC123xYz...",
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "is_active": true
    }
  }
  ```

### App User Setup Password
Used for first-time password setting via token.
- **URL**: `/api/app-user/setup-password`
- **Method**: `POST`
- **Request Body**:
  ```json
  {
    "token": "64_character_token_from_email",
    "password": "new_secure_password",
    "password_confirmation": "new_secure_password"
  }
  ```
- **Success Response**:
  ```json
  {
    "success": true,
    "message": "Password set successfully. You can now login."
  }
  ```

### Get My Profile
- **URL**: `/api/app-user/me`
- **Method**: `GET`
- **Auth**: Bearer Token Required

### Logout
- **URL**: `/api/app-user/logout`
- **Method**: `POST`
- **Auth**: Bearer Token Required

---

## 📱 2. Mobile App Training (Day-Based Structure)

### List Assigned Programs & Courses
Fetches the training programs and traditional courses assigned specifically to the logged-in learner.
- **URL**: `/api/app-user/courses`
- **Method**: `GET`
- **Auth**: Bearer Token Required
- **Success Response**:
  ```json
  {
    "success": true,
    "data": {
      "courses": [...],
      "training_programs": [
        {
          "id": 5,
          "title": "Solar Installation Basics",
          "image_url": "https://domain.com/storage/training_programs/img.jpg",
          "status": "upcoming",
          "trainer": { "name": "Sarah Wilson" }
        }
      ]
    }
  }
  ```

### Get Training Days (Curriculum)
Retrieve the daily structure for a specific program.
- **URL**: `/api/training-programs/{id}/days`
- **Method**: `GET`
- **Success Response**:
  ```json
  {
    "success": true,
    "data": [
      {
        "id": 10,
        "day_number": 1,
        "title": "Safety Procedures",
        "description": "Essential site safety...",
        "is_revision": false,
        "is_exam": false
      }
    ]
  }
  ```

### Get Day Materials
Get files, videos, and slides for a specific training day.
- **URL**: `/api/training-days/{id}/materials`
- **Method**: `GET`
- **Success Response**:
  ```json
  {
    "success": true,
    "data": [
      {
        "id": 50,
        "title": "Safety Guide PDF",
        "category": "documents",
        "type": "pdf",
        "file_url": "/storage/resources/guide.pdf",
        "size": "2.5 MB"
      }
    ]
  }
  ```

### Mark Training Day as Completed
- **URL**: `/api/training-days/{id}/complete`
- **Method**: `POST`
- **Success Response**:
  ```json
  {
    "success": true,
    "message": "Training day marked as completed",
    "data": { "completed_at": "2026-01-29 06:40:00" }
  }
  ```

### Get Program Progress
- **URL**: `/api/training-programs/{id}/progress`
- **Method**: `GET`
- **Success Response**:
  ```json
  {
    "success": true,
    "data": {
      "progress": 25.0,
      "completed_days": 1,
      "total_days": 4
    }
  }
  ```

### Check Certificate Eligibility
- **URL**: `/api/training-programs/{id}/certificate-eligibility`
- **Method**: `GET`
- **Success Response**:
  ```json
  {
    "success": true,
    "data": {
      "eligible": true,
      "completed_days": 15,
      "total_days": 15,
      "message": "You are eligible for a certificate"
    }
  }
  ```

### Training Programs Calendar
- **URL**: `/api/training-programs/calendar`
- **Method**: `GET`

---

## 📅 3. Events & General Calendar

### List Events
- **URL**: `/api/events`
- **Method**: `GET`

### Events Calendar (Grouped)
- **URL**: `/api/events/calendar`
- **Method**: `GET`
- **Query Params**: `start_date`, `end_date`, `category`
- **Success Response**:
  ```json
  {
    "success": true,
    "data": {
      "events_by_date": [
        {
          "date": "2026-02-15",
          "formatted_date": "Sunday, February 15, 2026",
          "events": [...]
        }
      ]
    }
  }
  ```

---

## 🖼️ 4. Media & Public Resources

### Gallery Items
- **URL**: `/api/gallery-items`
- **Method**: `GET`

### Useful Links
- **URL**: `/api/useful-links`
- **Method**: `GET`

### Active Annual Calendar
- **URL**: `/api/annual-calendars/active`
- **Method**: `GET`

### Trainers
- **URL**: `/api/trainers`
- **Method**: `GET`

---

## 📝 5. Submissions & Certificates

### Certificate Registration
- **URL**: `/api/certificates/register`
- **Method**: `POST`
- **Request Body**:
  ```json
  {
    "recipient_name": "John Doe",
    "recipient_email": "john@example.com",
    "course_id": 1,
    "app_user_id": 5
  }
  ```

### Form Submissions
- **URL**: `/api/form-submissions`
- **Method**: `POST`

---

## 🛠️ 6. Admin Integrations (System Admin Token Required)

### Create App User
- **URL**: `/api/admin/create-app-user`
- **Method**: `POST`
- **Request Body**: `{ "name": "...", "email": "..." }`

### Assign Course or Training Program
- **URL**: `/api/admin/assign-course`
- **Method**: `POST`
- **Request Body**:
  ```json
  {
    "app_user_id": 1,
    "course_id": 10,
    "training_program_id": 5
  }
  ```

### Create Course Section
- **URL**: `/api/admin/sections`
- **Method**: `POST`

### Upload Resource to Section
- **URL**: `/api/admin/sections/{id}/upload`
- **Method**: `POST` (Multipart Form)
