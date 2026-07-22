# API Reference

Base URL: `http://localhost:5000/api`
Interactive docs: `http://localhost:5000/api/docs` (Swagger UI)
OpenAPI JSON: `http://localhost:5000/api/docs.json`

All endpoints (except `/auth/*`, `/health`, `/shares/public/:token`) require a **Bearer JWT** in the `Authorization` header.

```
Authorization: Bearer <token>
```

---

## Auth

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | `{name,email,password}` | Create account, returns `{token,user}` |
| POST | `/auth/login` | `{email,password}` | Returns `{token,user}` |
| GET  | `/auth/me` | — | Current user (auth) |
| POST | `/auth/logout` | — | Auth — logs out (audit only, JWT is stateless) |
| POST | `/auth/forgot-password` | `{email}` | Sends reset email |
| POST | `/auth/reset-password` | `{token,password}` | Reset using emailed token |

### Example
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@demo.com","password":"Password123!"}'
```

---

## Files

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST   | `/files` | Upload (multipart, field `files`, optional `folderId`) |
| GET    | `/files?page=&limit=&category=&search=&starred=&trashed=&folderId=` | List with filters |
| GET    | `/files/stats` | Dashboard stats (totals, byCategory, recent) |
| GET    | `/files/search?q=` | ML-enhanced semantic search |
| GET    | `/files/recommendations` | Recommendations based on activity |
| GET    | `/files/:id` | Get one file |
| PATCH  | `/files/:id` | Update (rename / move / star / restore / trash) |
| DELETE | `/files/:id?hard=true` | Soft delete (default) or permanent |
| GET    | `/files/:id/download` | Increments counter, returns signed/source URL |

### Upload example
```bash
curl -X POST http://localhost:5000/api/files \
  -H "Authorization: Bearer $TOKEN" \
  -F "files=@./photo.jpg" \
  -F "files=@./notes.pdf"
```

---

## Folders

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST   | `/folders` | `{name, parent, color}` |
| GET    | `/folders?parent=` | List folders under parent (null = root) |
| GET    | `/folders/:id` | Folder + breadcrumb |
| PATCH  | `/folders/:id` | Rename / move / star |
| DELETE | `/folders/:id` | Soft-delete folder + contained files |

---

## Shares

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST   | `/shares` | `{fileId, email?, isPublic?, permission, expiresInDays?}` |
| GET    | `/shares/mine` | Shares I created |
| GET    | `/shares/shared-with-me` | Shares to me |
| GET    | `/shares/public/:token` | **Public** — view a public-linked share |
| PATCH  | `/shares/:id` | Update permission/expiry |
| DELETE | `/shares/:id` | Revoke |

`permission` ∈ `view` | `download` | `edit`

---

## Users

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET   | `/users/me` | Same as `/auth/me` |
| PATCH | `/users/me` | Update profile (`name`, `avatar`, `preferences`) |
| POST  | `/users/change-password` | `{currentPassword,newPassword}` |
| GET   | `/users/search?q=` | Search users (for share suggestions) |

---

## Notifications

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/notifications?page=&limit=` | List with unread count |
| POST   | `/notifications/read-all` | Mark all read |
| PATCH  | `/notifications/:id/read` | Mark one read |
| DELETE | `/notifications/:id` | Delete |

---

## Admin (role: admin)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/admin/overview` | System totals + 30-day signup chart |
| GET    | `/admin/users?page=&search=` | List users |
| PATCH  | `/admin/users/:id` | Update role / isActive / quota |
| DELETE | `/admin/users/:id` | Delete user + cascade |
| GET    | `/admin/files` | All files across users |
| GET    | `/admin/activity` | Activity log |

---

## ML proxy (auth)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET  | `/ml/health` | Forwards to Python service |
| POST | `/ml/ocr` | Forwards OCR request |

---

## Real-time events (Socket.IO)

Connect to the backend at the same host. Send `auth: { token }` during handshake.

| Event                | Payload                                | Direction |
|----------------------|-----------------------------------------|-----------|
| `file:uploaded`      | the new file document                  | server → client |
| `file:updated`       | the updated file document              | server → client |
| `file:deleted`       | `{ id, hard }`                          | server → client |
| `notification:new`   | `{ title, message, link }`             | server → client |

---

## Error response shape

```json
{
  "success": false,
  "message": "Human-readable error",
  "errors": [{ "field": "email", "message": "Valid email required" }]
}
```

HTTP status codes follow standard REST conventions:
- `400` validation error
- `401` auth required / invalid credentials
- `403` insufficient permissions
- `404` not found
- `409` conflict (e.g., duplicate email)
- `413` payload too large / quota exceeded
- `422` request validation failed
- `429` rate limit
- `5xx` server error
