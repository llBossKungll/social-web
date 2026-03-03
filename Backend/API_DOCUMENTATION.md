# Academic Connect API Documentation

## ระบบ Academic Connect - API Documentation

### Base URL
```
Development: http://localhost:3000/api
Production: https://your-domain.com/api
```

### Authentication
ระบบใช้ JWT (JSON Web Token) สำหรับการยืนยันตัวตน

#### วิธีใช้งาน
รวม Token ใน Header ของทุก request ที่ต้องการ authentication:
```
Authorization: Bearer <your_jwt_token>
```

---

## 🔐 Authentication Endpoints

### 1. Register
**POST** `/auth/register`

สร้างบัญชีผู้ใช้ใหม่

#### Request Body
```json
{
  "username": "string (required, unique)",
  "email": "string (required, unique)",
  "password": "string (required, min 6 characters)",
  "department_id": "number (optional)",
  "role_id": "number (optional, default: 1 - student)"
}
```

#### Response (201 Created)
```json
{
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "username": "testuser",
    "email": "test@example.com",
    "roleId": 1,
    "profile_image_url": null
  }
}
```

#### Error Responses
- **400**: Username or Email already exists
- **500**: Database error

---

### 2. Login
**POST** `/auth/login`

เข้าสู่ระบบและรับ JWT token

#### Request Body
```json
{
  "email": "string (required)",
  "password": "string (required)"
}
```

#### Response (200 OK)
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "username": "testuser",
    "email": "test@example.com",
    "roleId": 1,
    "profile_image_url": null
  }
}
```

#### Error Responses
- **401**: Invalid Email or Password
- **429**: Too many attempts (rate limited)

---

## 👤 User Endpoints

### 3. Get User Profile
**GET** `/user/profile`

ดึงข้อมูลโปรไฟล์ของผู้ใช้ที่ login อยู่

#### Headers
```
Authorization: Bearer <token>
```

#### Response (200 OK)
```json
{
  "id": 1,
  "username": "testuser",
  "email": "test@example.com",
  "role_id": 1,
  "profile_image_url": "/uploads/profileImage/avatar-1.jpg",
  "department_id": 1,
  "department_name": "IT"
}
```

---

### 4. Update User Profile
**PUT** `/user/profile`

อัปเดตข้อมูลโปรไฟล์

#### Headers
```
Authorization: Bearer <token>
```

#### Request Body
```json
{
  "username": "string (optional)",
  "email": "string (optional)",
  "department_id": "number (optional)"
}
```

#### Response (200 OK)
```json
{
  "message": "Profile updated successfully",
  "user": {
    "id": 1,
    "username": "newusername",
    "email": "newemail@example.com",
    "role_id": 1,
    "department_id": 2
  }
}
```

---

### 5. Upload Avatar
**POST** `/user/upload-avatar`

อัปโหลดรูปโปรไฟล์

#### Headers
```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

#### Request Body (Form Data)
```
avatar: <file>
```

#### Response (200 OK)
```json
{
  "message": "Avatar uploaded successfully",
  "url": "/uploads/profileImage/avatar-1-123456.jpg"
}
```

---

## 📝 Posts Endpoints

### 6. Get All Posts
**GET** `/posts`

ดึงโพสต์ทั้งหมด

#### Headers
```
Authorization: Bearer <token>
```

#### Query Parameters
- `type` (optional): Filter by post type ('general', 'academic', etc.)
- `department` (optional): Filter by department_id
- `limit` (optional): Number of posts to return (default: 20)
- `offset` (optional): Pagination offset

#### Response (200 OK)
```json
[
  {
    "id": 1,
    "author_id": 1,
    "title": "Post Title",
    "content": "Post content...",
    "post_type": "general",
    "created_at": "2026-02-27T08:00:00.000Z",
    "updated_at": "2026-02-27T08:00:00.000Z",
    "visibility": "public",
    "department_id": 1,
    "media_url": null,
    "media_type": null,
    "username": "testuser",
    "profile_image_url": "/uploads/profileImage/avatar-1.jpg",
    "role_id": 1,
    "department_name": "IT"
  }
]
```

---

### 7. Create Post
**POST** `/posts`

สร้างโพสต์ใหม่

#### Headers
```
Authorization: Bearer <token>
```

#### Request Body
```json
{
  "title": "string (required)",
  "content": "string (required)",
  "post_type": "string (optional, default: 'general')",
  "visibility": "string (optional, default: 'public')",
  "department_id": "number (optional)"
}
```

#### Response (201 Created)
```json
{
  "message": "Post created successfully",
  "post": {
    "id": 1,
    "title": "Post Title",
    "content": "Post content...",
    "author_id": 1,
    "post_type": "general",
    "created_at": "2026-02-27T08:00:00.000Z"
  }
}
```

---

### 8. Update Post
**PUT** `/posts/:id`

แก้ไขโพสต์ (เจ้าของโพสต์หรือ Admin เท่านั้น)

#### Headers
```
Authorization: Bearer <token>
```

#### Request Body
```json
{
  "title": "string (optional)",
  "content": "string (optional)",
  "post_type": "string (optional)",
  "visibility": "string (optional)"
}
```

#### Response (200 OK)
```json
{
  "message": "Post updated successfully",
  "post": {
    "id": 1,
    "title": "Updated Title",
    "content": "Updated content...",
    "updated_at": "2026-02-27T09:00:00.000Z"
  }
}
```

---

### 9. Delete Post
**DELETE** `/posts/:id`

ลบโพสต์ (เจ้าของโพสต์หรือ Admin เท่านั้น)

#### Headers
```
Authorization: Bearer <token>
```

#### Response (200 OK)
```json
{
  "message": "Post deleted successfully"
}
```

---

## 💬 Chat Endpoints

### 10. Get Chat Rooms
**GET** `/chat/rooms`

ดึงรายการห้องแชทที่ผู้ใช้เป็นสมาชิก

#### Headers
```
Authorization: Bearer <token>
```

#### Response (200 OK)
```json
[
  {
    "id": 1,
    "name": "College Global Chat",
    "type": "college",
    "created_at": "2026-02-27T08:00:00.000Z",
    "last_message": "Hello everyone!",
    "last_message_at": "2026-02-27T09:00:00.000Z",
    "member_status": "active",
    "display_name": "College Global Chat",
    "partner_image": null
  }
]
```

---

### 11. Get Messages in Room
**GET** `/chat/rooms/:roomId/messages`

ดึงข้อความในห้องแชท

#### Headers
```
Authorization: Bearer <token>
```

#### Query Parameters
- `limit` (optional): Number of messages (default: 50)
- `before` (optional): Get messages before this timestamp

#### Response (200 OK)
```json
[
  {
    "id": 1,
    "room_id": 1,
    "sender_id": 1,
    "sender_name": "testuser",
    "content": "Hello!",
    "media_url": null,
    "media_type": null,
    "created_at": "2026-02-27T08:00:00.000Z"
  }
]
```

---

## 📢 Notifications Endpoints

### 12. Get Notifications
**GET** `/notifications`

ดึงการแจ้งเตือนของผู้ใช้

#### Headers
```
Authorization: Bearer <token>
```

#### Query Parameters
- `unread_only` (optional): true เพื่อดึงเฉพาะที่ยังไม่ได้อ่าน
- `limit` (optional): Number of notifications (default: 20)

#### Response (200 OK)
```json
[
  {
    "id": 1,
    "user_id": 1,
    "title": "New Message",
    "message": "You have a new message",
    "is_read": false,
    "created_at": "2026-02-27T08:00:00.000Z",
    "type": "CHAT",
    "related_id": 4
  }
]
```

---

### 13. Mark Notification as Read
**PUT** `/notifications/:id/read`

ทำเครื่องหมายว่าอ่านการแจ้งเตือนแล้ว

#### Headers
```
Authorization: Bearer <token>
```

#### Response (200 OK)
```json
{
  "message": "Notification marked as read"
}
```

---

## 🔍 Search Endpoints

### 14. Search
**GET** `/search?q={searchTerm}`

ค้นหาผู้ใช้, โพสต์, และแผนก

#### Headers
```
Authorization: Bearer <token>
```

#### Query Parameters
- `q` (required): คำค้นหา
- `type` (optional): 'users', 'posts', 'departments', หรือ 'all' (default: 'all')

#### Response (200 OK)
```json
{
  "users": [
    {
      "id": 1,
      "username": "testuser",
      "profile_image_url": null,
      "department_name": "IT",
      "role_name": "student"
    }
  ],
  "posts": [
    {
      "id": 1,
      "title": "Test Post",
      "content": "Test content...",
      "username": "testuser",
      "profile_image_url": null
    }
  ],
  "departments": [
    {
      "id": 1,
      "name": "IT"
    }
  ]
}
```

---

## 🏢 Departments Endpoints

### 15. Get All Departments
**GET** `/departments`

ดึงรายการแผนกทั้งหมด (Public endpoint)

#### Response (200 OK)
```json
[
  {
    "id": 1,
    "name": "IT",
    "created_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": 2,
    "name": "Engineering",
    "created_at": "2026-01-01T00:00:00.000Z"
  }
]
```

---

## 👨‍💼 Admin Endpoints (ต้องการ Admin Role)

### 16. Get System Statistics
**GET** `/admin/stats`

ดึงสถิติระบบทั้งหมด (Admin only)

#### Headers
```
Authorization: Bearer <token>
```

#### Response (200 OK)
```json
{
  "users": {
    "total_users": "10",
    "students": "8",
    "teachers": "1",
    "admins": "1"
  },
  "posts": {
    "total_posts": "5",
    "general_posts": "5",
    "posts_last_7_days": "2"
  },
  "departments": [
    {
      "department": "IT",
      "user_count": "4"
    }
  ],
  "chat": {
    "total_rooms": "3",
    "college_rooms": "1",
    "department_rooms": "1",
    "private_rooms": "1"
  },
  "notifications": {
    "total_notifications": "10",
    "unread_notifications": "2"
  },
  "recentActivity": [
    {
      "category": "AUTH",
      "count": "5"
    }
  ]
}
```

---

### 17. Get All Users (Admin)
**GET** `/admin/users`

ดึงรายชื่อผู้ใช้ทั้งหมด (Admin only)

#### Headers
```
Authorization: Bearer <token>
```

#### Response (200 OK)
```json
[
  {
    "id": 1,
    "username": "testuser",
    "email": "test@example.com",
    "role_id": 1,
    "role_name": "student",
    "department_id": 1,
    "department_name": "IT",
    "profile_image_url": null,
    "created_at": "2026-01-01T00:00:00.000Z"
  }
]
```

---

### 18. Update User (Admin)
**PUT** `/admin/users/:id`

อัปเดตข้อมูลผู้ใช้ใดก็ได้ (Admin only)

#### Headers
```
Authorization: Bearer <token>
```

#### Request Body
```json
{
  "username": "string (optional)",
  "email": "string (optional)",
  "role_id": "number (optional)",
  "department_id": "number (optional)"
}
```

#### Response (200 OK)
```json
{
  "message": "User updated successfully",
  "user": {
    "id": 1,
    "username": "updateduser",
    "email": "updated@example.com",
    "role_id": 2,
    "department_id": 2
  }
}
```

---

### 19. Get Audit Logs
**GET** `/admin/audit-logs`

ดึงบันทึกการใช้งานระบบ (Admin only)

#### Headers
```
Authorization: Bearer <token>
```

#### Query Parameters
- `category` (optional): 'AUTH', 'POST', 'CHAT', 'ADMIN', 'SYSTEM', หรือ 'all'

#### Response (200 OK)
```json
[
  {
    "id": 1,
    "user_id": 1,
    "action": "USER_LOGIN",
    "details": "User logged in from ::1",
    "timestamp": "2026-02-27T08:00:00.000Z",
    "category": "AUTH",
    "username": "testuser"
  }
]
```

---

## 🎓 Academic Endpoints (Teacher & Admin)

### 20. Get Department Statistics
**GET** `/academic/stats`

ดึงสถิติแผนก (Teacher & Admin only)

#### Headers
```
Authorization: Bearer <token>
```

#### Response (200 OK)
```json
[
  {
    "department": "IT",
    "student_count": "10",
    "average_gpa": "3.50"
  }
]
```

---

### 21. Get User Academic Status
**GET** `/user/academic-status`

ดึงสถานะการเรียนของผู้ใช้

#### Headers
```
Authorization: Bearer <token>
```

#### Response (200 OK)
```json
[
  {
    "id": 1,
    "user_id": 1,
    "semester": "2025-1",
    "gpa": "3.50",
    "credits_earned": 15,
    "status": "enrolled",
    "created_at": "2026-01-01T00:00:00.000Z"
  }
]
```

---

## ❌ Error Responses

### Common Error Codes

#### 400 Bad Request
```json
{
  "message": "Invalid request data"
}
```

#### 401 Unauthorized
```json
{
  "message": "Access Denied: No Token Provided"
}
```

#### 403 Forbidden
```json
{
  "message": "Access denied: Insufficient permissions"
}
```

#### 404 Not Found
```json
{
  "message": "Resource not found"
}
```

#### 429 Too Many Requests
```json
{
  "error": "Too many attempts, please try again later."
}
```

#### 500 Internal Server Error
```json
{
  "error": "Internal server error message"
}
```

---

## 📝 Notes

### Rate Limiting
- Authentication endpoints (login/register): 20 requests per 15 minutes
- Other endpoints: 100 requests per 15 minutes

### File Uploads
- Profile images: จัดเก็บใน `/uploads/profileImage/`
- Post media: จัดเก็บใน `/uploads/posts/`
- รองรับไฟล์: jpg, jpeg, png, gif (สูงสุด 5MB)

### WebSocket (Socket.IO)
- Real-time chat events
- Notifications
- Endpoint: `ws://localhost:3000`

---

## 🔧 Environment Variables

```env
# Database
DB_USER=admin_user
DB_PASSWORD=SecurePassword123!
DB_HOST=127.0.0.1
DB_PORT=5432
DB_NAME=academic_connect_db

# Redis
REDIS_PASSWORD=SecurePassword456!
REDIS_HOST=127.0.0.1
REDIS_PORT=6379

# Security
JWT_SECRET=RandomStringSomethingSecure123!

# Frontend (CORS)
FRONTEND_URL=http://localhost:5173

# Production
NODE_ENV=production
```

---

**Version**: 1.0.0  
**Last Updated**: 27 February 2026  
**Author**: Academic Connect Team
