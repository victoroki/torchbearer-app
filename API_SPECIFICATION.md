# Torchbearer Training Platform - API Specification

**Version:** 1.0.0  
**Last Updated:** January 28, 2026  
**Authentication:** JWT Bearer Token

---

## Table of Contents

1. [Authentication APIs](#1-authentication-apis)
2. [User & Profile APIs](#2-user--profile-apis)
3. [Course & Training APIs](#3-course--training-apis)
4. [Material & Secure Viewer APIs](#4-material--secure-viewer-apis)
5. [Revision & Exam APIs](#5-revision--exam-apis)
6. [Rewards & Certificate APIs](#6-rewards--certificate-apis)
7. [Dashboard & Progress APIs](#7-dashboard--progress-apis)
8. [Security & Activity APIs](#8-security--activity-apis)
9. [Error Codes Reference](#9-error-codes-reference)
10. [Data Models](#10-data-models)

---

## Base URL

```
Production: https://api.torchbearer-training.com/v1
Staging: https://staging-api.torchbearer-training.com/v1
```

---

## 1. Authentication APIs

### 1.1 Login

**Endpoint:** `POST /auth/login`  
**Authentication Required:** No  
**Description:** Authenticate user and receive access token

#### Request Headers
```json
{
  "Content-Type": "application/json"
}
```

#### Request Body
```json
{
  "email": "alex.sterling@example.com",
  "password": "SecurePassword123!"
}
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "usr_1234567890",
      "name": "Alex Sterling",
      "email": "alex.sterling@example.com",
      "role": "student",
      "membership_type": "premium",
      "enrollment_date": "2026-01-15T00:00:00Z",
      "avatar_url": null
    },
    "tokens": {
      "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "expires_in": 3600,
      "token_type": "Bearer"
    }
  },
  "message": "Login successful"
}
```

#### Error Responses
```json
// 401 Unauthorized - Invalid credentials
{
  "success": false,
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Invalid email or password"
  }
}

// 403 Forbidden - Account locked
{
  "success": false,
  "error": {
    "code": "ACCOUNT_LOCKED",
    "message": "Your account has been locked. Please contact support."
  }
}

// 429 Too Many Requests
{
  "success": false,
  "error": {
    "code": "TOO_MANY_ATTEMPTS",
    "message": "Too many login attempts. Please try again in 15 minutes.",
    "retry_after": 900
  }
}
```

---

### 1.2 Logout

**Endpoint:** `POST /auth/logout`  
**Authentication Required:** Yes  
**Description:** Invalidate current session and tokens

#### Request Headers
```json
{
  "Authorization": "Bearer {access_token}",
  "Content-Type": "application/json"
}
```

#### Request Body
```json
{
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

### 1.3 Refresh Token

**Endpoint:** `POST /auth/refresh`  
**Authentication Required:** No  
**Description:** Get new access token using refresh token

#### Request Headers
```json
{
  "Content-Type": "application/json"
}
```

#### Request Body
```json
{
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expires_in": 3600,
    "token_type": "Bearer"
  }
}
```

#### Error Response (401 Unauthorized)
```json
{
  "success": false,
  "error": {
    "code": "INVALID_REFRESH_TOKEN",
    "message": "Invalid or expired refresh token"
  }
}
```

---

### 1.4 Forgot Password

**Endpoint:** `POST /auth/forgot-password`  
**Authentication Required:** No  
**Description:** Request password reset email

#### Request Body
```json
{
  "email": "alex.sterling@example.com"
}
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "message": "If an account exists with this email, a password reset link has been sent."
}
```

---

### 1.5 Reset Password

**Endpoint:** `POST /auth/reset-password`  
**Authentication Required:** No  
**Description:** Reset password using token from email

#### Request Body
```json
{
  "reset_token": "abc123def456...",
  "new_password": "NewSecurePassword123!",
  "confirm_password": "NewSecurePassword123!"
}
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "message": "Password reset successfully. Please login with your new password."
}
```

#### Error Response (400 Bad Request)
```json
{
  "success": false,
  "error": {
    "code": "INVALID_RESET_TOKEN",
    "message": "Invalid or expired reset token"
  }
}
```

---

### 1.6 Validate Session

**Endpoint:** `GET /auth/validate`  
**Authentication Required:** Yes  
**Description:** Check if current session is valid

#### Request Headers
```json
{
  "Authorization": "Bearer {access_token}"
}
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "data": {
    "valid": true,
    "user_id": "usr_1234567890",
    "expires_at": "2026-01-28T18:00:00Z"
  }
}
```

---

## 2. User & Profile APIs

### 2.1 Get User Profile

**Endpoint:** `GET /users/profile`  
**Authentication Required:** Yes  
**Description:** Fetch current user's profile details

#### Request Headers
```json
{
  "Authorization": "Bearer {access_token}"
}
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "usr_1234567890",
      "name": "Alex Sterling",
      "email": "alex.sterling@example.com",
      "phone": "+1234567890",
      "avatar_url": null,
      "membership_type": "premium",
      "membership_expires_at": "2027-01-15T00:00:00Z",
      "enrollment_date": "2026-01-15T00:00:00Z",
      "timezone": "America/New_York",
      "created_at": "2026-01-15T00:00:00Z",
      "updated_at": "2026-01-28T12:00:00Z"
    }
  }
}
```

---

### 2.2 Get Training Progress Summary

**Endpoint:** `GET /users/progress`  
**Authentication Required:** Yes  
**Description:** Fetch user's overall training progress

#### Request Headers
```json
{
  "Authorization": "Bearer {access_token}"
}
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "data": {
    "overall_progress": {
      "current_day": 12,
      "total_days": 15,
      "completion_percentage": 80,
      "days_completed": 12,
      "days_remaining": 3,
      "started_at": "2026-01-15T00:00:00Z",
      "estimated_completion": "2026-01-30T00:00:00Z"
    },
    "certificate_status": {
      "eligible": false,
      "eligible_on_day": 15,
      "registered": false
    },
    "achievements": {
      "total_earned": 3,
      "total_available": 10
    }
  }
}
```

---

### 2.3 Update Profile

**Endpoint:** `PATCH /users/profile`  
**Authentication Required:** Yes  
**Description:** Update user profile information

#### Request Headers
```json
{
  "Authorization": "Bearer {access_token}",
  "Content-Type": "application/json"
}
```

#### Request Body
```json
{
  "name": "Alex Sterling Jr.",
  "phone": "+1234567890",
  "timezone": "America/Los_Angeles"
}
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "usr_1234567890",
      "name": "Alex Sterling Jr.",
      "email": "alex.sterling@example.com",
      "phone": "+1234567890",
      "timezone": "America/Los_Angeles",
      "updated_at": "2026-01-28T17:00:00Z"
    }
  },
  "message": "Profile updated successfully"
}
```

---

### 2.4 Change Password

**Endpoint:** `POST /users/change-password`  
**Authentication Required:** Yes  
**Description:** Change user password

#### Request Headers
```json
{
  "Authorization": "Bearer {access_token}",
  "Content-Type": "application/json"
}
```

#### Request Body
```json
{
  "current_password": "OldPassword123!",
  "new_password": "NewSecurePassword123!",
  "confirm_password": "NewSecurePassword123!"
}
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "message": "Password changed successfully"
}
```

#### Error Response (400 Bad Request)
```json
{
  "success": false,
  "error": {
    "code": "INVALID_CURRENT_PASSWORD",
    "message": "Current password is incorrect"
  }
}
```

---

## 3. Course & Training APIs

### 3.1 Get Available Courses

**Endpoint:** `GET /courses`  
**Authentication Required:** Yes  
**Description:** Fetch all courses available to the user

#### Request Headers
```json
{
  "Authorization": "Bearer {access_token}"
}
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "data": {
    "courses": [
      {
        "id": "crs_001",
        "title": "Advanced Secure Training",
        "description": "Master the art of high-value asset management",
        "total_days": 15,
        "total_lessons": 45,
        "status": "in_progress",
        "progress_percentage": 80,
        "thumbnail_url": "https://cdn.torchbearer.com/courses/advanced-secure.jpg",
        "started_at": "2026-01-15T00:00:00Z",
        "enrollment_status": "active"
      },
      {
        "id": "crs_002",
        "title": "Elite Leadership",
        "description": "Advanced leadership strategies",
        "total_days": 15,
        "total_lessons": 50,
        "status": "locked",
        "progress_percentage": 0,
        "thumbnail_url": "https://cdn.torchbearer.com/courses/elite-leadership.jpg",
        "unlock_condition": "Complete Advanced Secure Training",
        "enrollment_status": "locked"
      }
    ]
  }
}
```

---

### 3.2 Get Course Details

**Endpoint:** `GET /courses/{course_id}`  
**Authentication Required:** Yes  
**Description:** Fetch detailed information about a specific course

#### Request Headers
```json
{
  "Authorization": "Bearer {access_token}"
}
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "data": {
    "course": {
      "id": "crs_001",
      "title": "Advanced Secure Training",
      "description": "Master the art of high-value asset management",
      "total_days": 15,
      "total_lessons": 45,
      "status": "in_progress",
      "progress_percentage": 80,
      "thumbnail_url": "https://cdn.torchbearer.com/courses/advanced-secure.jpg",
      "started_at": "2026-01-15T00:00:00Z",
      "current_day": 12,
      "days_structure": [
        {
          "day": 1,
          "title": "Introduction to Premium Assets",
          "lessons_count": 3,
          "status": "completed",
          "completed_at": "2026-01-15T23:59:00Z"
        },
        {
          "day": 2,
          "title": "Security Protocols",
          "lessons_count": 3,
          "status": "in_progress",
          "unlocked_at": "2026-01-16T00:00:00Z"
        },
        {
          "day": 3,
          "title": "Threat Modeling",
          "lessons_count": 3,
          "status": "locked",
          "unlock_date": "2026-01-17T00:00:00Z"
        }
      ]
    }
  }
}
```

---

### 3.3 Get Daily Lessons

**Endpoint:** `GET /courses/{course_id}/days/{day_number}/lessons`  
**Authentication Required:** Yes  
**Description:** Fetch all lessons for a specific day

#### Request Headers
```json
{
  "Authorization": "Bearer {access_token}"
}
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "data": {
    "day": {
      "day_number": 2,
      "title": "Security Protocols",
      "description": "Learn advanced security protocols",
      "status": "in_progress",
      "unlocked_at": "2026-01-16T00:00:00Z"
    },
    "lessons": [
      {
        "id": "lsn_001",
        "number": "01",
        "title": "Introduction to Premium Assets",
        "duration_minutes": 12,
        "status": "completed",
        "locked": false,
        "completed_at": "2026-01-15T14:30:00Z",
        "has_material": true,
        "material_type": "pdf"
      },
      {
        "id": "lsn_002",
        "number": "02",
        "title": "Advanced Secure Protocols",
        "duration_minutes": 45,
        "status": "in_progress",
        "locked": false,
        "progress_percentage": 65,
        "last_accessed_at": "2026-01-16T10:00:00Z",
        "has_material": true,
        "material_type": "pdf"
      },
      {
        "id": "lsn_003",
        "number": "03",
        "title": "Market Strategies",
        "duration_minutes": 32,
        "status": "locked",
        "locked": true,
        "unlock_condition": "Complete lesson 02",
        "has_material": true,
        "material_type": "pdf"
      }
    ]
  }
}
```

---

### 3.4 Mark Lesson as Complete

**Endpoint:** `POST /courses/{course_id}/lessons/{lesson_id}/complete`  
**Authentication Required:** Yes  
**Description:** Mark a lesson as completed

#### Request Headers
```json
{
  "Authorization": "Bearer {access_token}",
  "Content-Type": "application/json"
}
```

#### Request Body
```json
{
  "completion_time_seconds": 720,
  "quiz_score": 85
}
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "data": {
    "lesson": {
      "id": "lsn_002",
      "status": "completed",
      "completed_at": "2026-01-16T11:00:00Z",
      "completion_time_seconds": 720
    },
    "progress_update": {
      "day_progress": 100,
      "overall_progress": 82,
      "next_unlocked_lesson": "lsn_003"
    }
  },
  "message": "Lesson completed successfully"
}
```

---

## 4. Material & Secure Viewer APIs

### 4.1 Get Material Access Token

**Endpoint:** `POST /materials/{lesson_id}/access`  
**Authentication Required:** Yes  
**Description:** Request secure access to lesson material

#### Request Headers
```json
{
  "Authorization": "Bearer {access_token}",
  "Content-Type": "application/json"
}
```

#### Request Body
```json
{
  "device_id": "device_abc123",
  "platform": "android"
}
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "data": {
    "material_token": "mat_eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expires_in": 3600,
    "material_info": {
      "lesson_id": "lsn_002",
      "title": "Advanced Secure Protocols",
      "type": "pdf",
      "total_pages": 6,
      "watermark_data": {
        "user_id": "usr_1234567890",
        "user_email": "alex.sterling@example.com",
        "access_timestamp": "2026-01-28T17:00:00Z"
      }
    }
  }
}
```

#### Error Response (403 Forbidden)
```json
{
  "success": false,
  "error": {
    "code": "LESSON_LOCKED",
    "message": "This lesson is locked. Complete previous lessons to unlock."
  }
}
```

---

### 4.2 Stream Material Content

**Endpoint:** `GET /materials/stream/{material_token}`  
**Authentication Required:** Yes (via material_token)  
**Description:** Stream material content page by page

#### Query Parameters
```
page: integer (required) - Page number to fetch (1-indexed)
```

#### Request Headers
```json
{
  "Authorization": "Bearer {access_token}",
  "X-Material-Token": "{material_token}"
}
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "data": {
    "page_number": 1,
    "total_pages": 6,
    "content": {
      "type": "html",
      "html": "<div class='material-content'>...</div>"
    },
    "watermark": {
      "text": "alex.sterling@example.com • Jan 28, 2026 5:00 PM",
      "position": "diagonal",
      "opacity": 0.08
    },
    "security": {
      "download_disabled": true,
      "print_disabled": true,
      "copy_disabled": true,
      "screenshot_warning": true
    }
  }
}
```

---

### 4.3 Get Material Metadata

**Endpoint:** `GET /materials/{lesson_id}/metadata`  
**Authentication Required:** Yes  
**Description:** Get material information without accessing content

#### Request Headers
```json
{
  "Authorization": "Bearer {access_token}"
}
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "data": {
    "lesson_id": "lsn_002",
    "title": "Advanced Secure Protocols",
    "type": "pdf",
    "total_pages": 6,
    "file_size_mb": 2.5,
    "duration_estimate_minutes": 45,
    "last_accessed_at": "2026-01-28T10:00:00Z",
    "access_count": 3,
    "is_locked": false
  }
}
```

---

### 4.4 Track Material Access

**Endpoint:** `POST /materials/{lesson_id}/track`  
**Authentication Required:** Yes  
**Description:** Log material access for analytics and security

#### Request Headers
```json
{
  "Authorization": "Bearer {access_token}",
  "Content-Type": "application/json"
}
```

#### Request Body
```json
{
  "event_type": "page_view",
  "page_number": 3,
  "time_spent_seconds": 120,
  "device_info": {
    "platform": "android",
    "device_id": "device_abc123",
    "app_version": "1.0.0"
  }
}
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "message": "Access tracked successfully"
}
```

---

## 5. Revision & Exam APIs

### 5.1 Get Revision Materials

**Endpoint:** `GET /courses/{course_id}/revision`  
**Authentication Required:** Yes  
**Description:** Fetch revision materials for the course

#### Request Headers
```json
{
  "Authorization": "Bearer {access_token}"
}
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "data": {
    "revision_items": [
      {
        "id": "rev_001",
        "title": "Quick Review",
        "description": "Review key concepts from all 15 days",
        "type": "flashcards",
        "total_items": 50,
        "completed_items": 30,
        "status": "in_progress",
        "icon": "📝"
      },
      {
        "id": "rev_002",
        "title": "Practice Exam",
        "description": "Full-length practice examination",
        "type": "exam",
        "total_questions": 100,
        "duration_minutes": 120,
        "attempts_allowed": 3,
        "attempts_used": 1,
        "best_score": 85,
        "status": "available",
        "icon": "📋"
      }
    ]
  }
}
```

---

### 5.2 Get Exam Details

**Endpoint:** `GET /exams/{exam_id}`  
**Authentication Required:** Yes  
**Description:** Fetch exam information and questions

#### Request Headers
```json
{
  "Authorization": "Bearer {access_token}"
}
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "data": {
    "exam": {
      "id": "exam_001",
      "title": "Practice Exam",
      "description": "Comprehensive assessment",
      "total_questions": 100,
      "duration_minutes": 120,
      "passing_score": 70,
      "attempts_allowed": 3,
      "attempts_remaining": 2,
      "status": "available"
    },
    "previous_attempts": [
      {
        "attempt_number": 1,
        "score": 85,
        "passed": true,
        "completed_at": "2026-01-25T14:00:00Z",
        "time_taken_minutes": 110
      }
    ]
  }
}
```

---

### 5.3 Submit Exam Attempt

**Endpoint:** `POST /exams/{exam_id}/submit`  
**Authentication Required:** Yes  
**Description:** Submit exam answers for grading

#### Request Headers
```json
{
  "Authorization": "Bearer {access_token}",
  "Content-Type": "application/json"
}
```

#### Request Body
```json
{
  "answers": [
    {
      "question_id": "q_001",
      "selected_option": "A"
    },
    {
      "question_id": "q_002",
      "selected_option": "C"
    }
  ],
  "time_taken_minutes": 115
}
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "data": {
    "result": {
      "score": 92,
      "total_questions": 100,
      "correct_answers": 92,
      "incorrect_answers": 8,
      "passed": true,
      "passing_score": 70,
      "time_taken_minutes": 115,
      "completed_at": "2026-01-28T17:00:00Z"
    },
    "certificate_unlocked": true
  },
  "message": "Exam submitted successfully"
}
```

---

## 6. Rewards & Certificate APIs

### 6.1 Get Rewards Status

**Endpoint:** `GET /rewards`  
**Authentication Required:** Yes  
**Description:** Fetch user's rewards and achievements

#### Request Headers
```json
{
  "Authorization": "Bearer {access_token}"
}
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "data": {
    "achievements": [
      {
        "id": "ach_001",
        "title": "Alumni Perks Unlocked",
        "description": "Access exclusive resources",
        "icon": "🎁",
        "unlocked": true,
        "unlocked_at": "2026-01-28T00:00:00Z"
      },
      {
        "id": "ach_002",
        "title": "Perfect Attendance",
        "description": "Complete all 15 days without missing",
        "icon": "⭐",
        "unlocked": false,
        "progress": 12,
        "total": 15
      }
    ],
    "badges": [
      {
        "id": "bdg_001",
        "name": "Quick Learner",
        "description": "Complete 5 lessons in one day",
        "earned_at": "2026-01-20T00:00:00Z"
      }
    ]
  }
}
```

---

### 6.2 Check Certificate Eligibility

**Endpoint:** `GET /certificates/eligibility`  
**Authentication Required:** Yes  
**Description:** Check if user is eligible for certificate

#### Request Headers
```json
{
  "Authorization": "Bearer {access_token}"
}
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "data": {
    "eligible": true,
    "requirements": {
      "days_completed": {
        "required": 15,
        "completed": 15,
        "met": true
      },
      "exam_passed": {
        "required": true,
        "passed": true,
        "score": 92,
        "met": true
      },
      "attendance": {
        "required_percentage": 100,
        "actual_percentage": 100,
        "met": true
      }
    },
    "certificate_available": true
  }
}
```

---

### 6.3 Register for Certificate

**Endpoint:** `POST /certificates/register`  
**Authentication Required:** Yes  
**Description:** Register user details for certificate generation

#### Request Headers
```json
{
  "Authorization": "Bearer {access_token}",
  "Content-Type": "application/json"
}
```

#### Request Body
```json
{
  "full_name": "Alex Sterling",
  "preferred_name": "Alex Sterling",
  "mailing_address": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zip": "10001",
    "country": "USA"
  },
  "linkedin_url": "https://linkedin.com/in/alexsterling"
}
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "data": {
    "certificate": {
      "id": "cert_001",
      "status": "processing",
      "estimated_ready_at": "2026-01-29T00:00:00Z"
    }
  },
  "message": "Certificate registration successful. Your certificate will be ready within 24 hours."
}
```

---

### 6.4 Get Certificate Details

**Endpoint:** `GET /certificates/{certificate_id}`  
**Authentication Required:** Yes  
**Description:** Fetch certificate information

#### Request Headers
```json
{
  "Authorization": "Bearer {access_token}"
}
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "data": {
    "certificate": {
      "id": "cert_001",
      "type": "Professional Training Certificate",
      "course_title": "Advanced Secure Training",
      "recipient_name": "Alex Sterling",
      "issue_date": "2026-01-29T00:00:00Z",
      "certificate_number": "TORCH-2026-001234",
      "status": "issued",
      "verification_url": "https://verify.torchbearer.com/cert_001",
      "preview_url": "https://cdn.torchbearer.com/certificates/preview/cert_001.jpg",
      "can_download": true
    }
  }
}
```

---

### 6.5 Download Certificate

**Endpoint:** `GET /certificates/{certificate_id}/download`  
**Authentication Required:** Yes  
**Description:** Download certificate as PDF

#### Request Headers
```json
{
  "Authorization": "Bearer {access_token}"
}
```

#### Query Parameters
```
format: string (optional) - "pdf" or "png" (default: "pdf")
```

#### Success Response (200 OK)
```
Content-Type: application/pdf
Content-Disposition: attachment; filename="certificate_alex_sterling.pdf"

[Binary PDF data]
```

---

## 7. Dashboard & Progress APIs

### 7.1 Get Dashboard Data

**Endpoint:** `GET /dashboard`  
**Authentication Required:** Yes  
**Description:** Fetch all data needed for dashboard screen

#### Request Headers
```json
{
  "Authorization": "Bearer {access_token}"
}
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "data": {
    "user": {
      "name": "Alex Sterling",
      "greeting": "Good Morning"
    },
    "overall_progress": {
      "completed": 12,
      "total": 18,
      "percentage": 65
    },
    "current_course": {
      "id": "crs_001",
      "title": "Advanced Secure Training",
      "day": 12,
      "total_days": 15,
      "progress": 80,
      "status": "in_progress"
    },
    "courses": [
      {
        "id": "crs_001",
        "title": "Foundations of Mastery",
        "lessons": 12,
        "progress": 42,
        "status": "in_progress",
        "thumbnail_url": "https://cdn.torchbearer.com/courses/foundations.jpg"
      },
      {
        "id": "crs_002",
        "title": "Advanced Strategies",
        "lessons": 10,
        "progress": 0,
        "status": "start",
        "thumbnail_url": "https://cdn.torchbearer.com/courses/advanced.jpg"
      },
      {
        "id": "crs_003",
        "title": "Elite Leadership",
        "lessons": 15,
        "progress": 0,
        "status": "locked",
        "thumbnail_url": "https://cdn.torchbearer.com/courses/elite.jpg"
      }
    ],
    "notifications": {
      "unread_count": 3
    }
  }
}
```

---

### 7.2 Get Daily Progress

**Endpoint:** `GET /progress/daily`  
**Authentication Required:** Yes  
**Description:** Fetch daily completion status

#### Request Headers
```json
{
  "Authorization": "Bearer {access_token}"
}
```

#### Query Parameters
```
course_id: string (required)
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "data": {
    "daily_progress": [
      {
        "day": 1,
        "date": "2026-01-15",
        "status": "completed",
        "lessons_completed": 3,
        "total_lessons": 3,
        "time_spent_minutes": 45
      },
      {
        "day": 2,
        "date": "2026-01-16",
        "status": "in_progress",
        "lessons_completed": 2,
        "total_lessons": 3,
        "time_spent_minutes": 30
      },
      {
        "day": 3,
        "date": "2026-01-17",
        "status": "locked",
        "lessons_completed": 0,
        "total_lessons": 3,
        "unlock_date": "2026-01-17T00:00:00Z"
      }
    ]
  }
}
```

---

## 8. Security & Activity APIs

### 8.1 Validate Material Access

**Endpoint:** `POST /security/validate-access`  
**Authentication Required:** Yes  
**Description:** Validate if user has permission to access material

#### Request Headers
```json
{
  "Authorization": "Bearer {access_token}",
  "Content-Type": "application/json"
}
```

#### Request Body
```json
{
  "lesson_id": "lsn_002",
  "device_id": "device_abc123",
  "platform": "android"
}
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "data": {
    "access_granted": true,
    "reason": "User has completed prerequisites",
    "expires_at": "2026-01-28T18:00:00Z"
  }
}
```

#### Error Response (403 Forbidden)
```json
{
  "success": false,
  "error": {
    "code": "ACCESS_DENIED",
    "message": "You do not have permission to access this material",
    "reason": "Prerequisites not completed"
  }
}
```

---

### 8.2 Log Activity

**Endpoint:** `POST /security/log-activity`  
**Authentication Required:** Yes  
**Description:** Log user activity for security monitoring

#### Request Headers
```json
{
  "Authorization": "Bearer {access_token}",
  "Content-Type": "application/json"
}
```

#### Request Body
```json
{
  "activity_type": "material_access",
  "resource_id": "lsn_002",
  "device_info": {
    "device_id": "device_abc123",
    "platform": "android",
    "app_version": "1.0.0",
    "ip_address": "192.168.1.1"
  },
  "metadata": {
    "page_number": 3,
    "time_spent_seconds": 120
  }
}
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "message": "Activity logged successfully"
}
```

---

### 8.3 Report Suspicious Activity

**Endpoint:** `POST /security/report-suspicious`  
**Authentication Required:** Yes  
**Description:** Report potential security violations

#### Request Headers
```json
{
  "Authorization": "Bearer {access_token}",
  "Content-Type": "application/json"
}
```

#### Request Body
```json
{
  "activity_type": "screenshot_attempt",
  "resource_id": "lsn_002",
  "timestamp": "2026-01-28T17:00:00Z",
  "device_info": {
    "device_id": "device_abc123",
    "platform": "android"
  }
}
```

#### Success Response (200 OK)
```json
{
  "success": true,
  "data": {
    "report_id": "rpt_001",
    "status": "under_review"
  },
  "message": "Suspicious activity reported"
}
```

---

## 9. Error Codes Reference

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `INVALID_CREDENTIALS` | 401 | Invalid email or password |
| `ACCOUNT_LOCKED` | 403 | User account is locked |
| `TOO_MANY_ATTEMPTS` | 429 | Too many login attempts |
| `INVALID_REFRESH_TOKEN` | 401 | Refresh token is invalid or expired |
| `INVALID_RESET_TOKEN` | 400 | Password reset token is invalid |
| `LESSON_LOCKED` | 403 | Lesson is locked |
| `ACCESS_DENIED` | 403 | User does not have permission |
| `RESOURCE_NOT_FOUND` | 404 | Requested resource not found |
| `VALIDATION_ERROR` | 400 | Request validation failed |
| `SERVER_ERROR` | 500 | Internal server error |
| `CERTIFICATE_NOT_ELIGIBLE` | 403 | User not eligible for certificate |
| `EXAM_ATTEMPTS_EXCEEDED` | 403 | Maximum exam attempts reached |

---

## 10. Data Models

### User Model
```typescript
interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar_url?: string;
  membership_type: 'premium' | 'basic';
  membership_expires_at: string;
  enrollment_date: string;
  timezone: string;
  created_at: string;
  updated_at: string;
}
```

### Course Model
```typescript
interface Course {
  id: string;
  title: string;
  description: string;
  total_days: number;
  total_lessons: number;
  status: 'not_started' | 'in_progress' | 'completed' | 'locked';
  progress_percentage: number;
  thumbnail_url: string;
  started_at?: string;
  completed_at?: string;
  enrollment_status: 'active' | 'locked' | 'completed';
}
```

### Lesson Model
```typescript
interface Lesson {
  id: string;
  number: string;
  title: string;
  duration_minutes: number;
  status: 'completed' | 'in_progress' | 'locked';
  locked: boolean;
  progress_percentage?: number;
  completed_at?: string;
  last_accessed_at?: string;
  has_material: boolean;
  material_type: 'pdf' | 'video' | 'interactive';
}
```

### Certificate Model
```typescript
interface Certificate {
  id: string;
  type: string;
  course_title: string;
  recipient_name: string;
  issue_date: string;
  certificate_number: string;
  status: 'processing' | 'issued' | 'revoked';
  verification_url: string;
  preview_url: string;
  can_download: boolean;
}
```

---

## Authentication Flow

1. **Login** → Receive `access_token` and `refresh_token`
2. **Store tokens** securely (AsyncStorage/SecureStore)
3. **Include `access_token`** in `Authorization` header for all authenticated requests
4. **When `access_token` expires** → Use `refresh_token` to get new `access_token`
5. **If `refresh_token` expires** → Redirect to login

---

## Rate Limiting

All endpoints are rate-limited:
- **Authentication endpoints**: 5 requests per minute
- **Read endpoints (GET)**: 100 requests per minute
- **Write endpoints (POST/PATCH/DELETE)**: 30 requests per minute

Rate limit headers included in response:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1643385600
```

---

## Pagination

List endpoints support pagination:

**Query Parameters:**
```
page: integer (default: 1)
per_page: integer (default: 20, max: 100)
```

**Response Format:**
```json
{
  "success": true,
  "data": {
    "items": [...],
    "pagination": {
      "current_page": 1,
      "per_page": 20,
      "total_pages": 5,
      "total_items": 100,
      "has_next": true,
      "has_prev": false
    }
  }
}
```

---

## Webhooks (Optional)

For real-time updates, the platform can send webhooks for:
- Lesson completion
- Certificate issuance
- Course unlocks
- Achievement earned

**Webhook Payload Example:**
```json
{
  "event": "lesson.completed",
  "timestamp": "2026-01-28T17:00:00Z",
  "data": {
    "user_id": "usr_1234567890",
    "lesson_id": "lsn_002",
    "course_id": "crs_001"
  }
}
```

---

## Security Best Practices

1. **Always use HTTPS** for all API requests
2. **Store tokens securely** using platform-specific secure storage
3. **Implement token refresh** before expiration
4. **Validate all user inputs** on client side
5. **Handle errors gracefully** and don't expose sensitive information
6. **Implement request timeouts** (30 seconds recommended)
7. **Log security events** (failed logins, suspicious activity)
8. **Use certificate pinning** for production apps

---

## Support & Contact

**API Documentation:** https://docs.torchbearer-training.com  
**Developer Portal:** https://developers.torchbearer-training.com  
**Support Email:** api-support@torchbearer-training.com  
**Status Page:** https://status.torchbearer-training.com

---

**End of API Specification**
