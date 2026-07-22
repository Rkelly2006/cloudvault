# System Architecture

## High-level overview

```
┌────────────────────────┐     HTTPS / WebSocket      ┌────────────────────────────┐
│   React + Vite SPA     │ ─────────────────────────► │  Express API (Node.js)     │
│   (Tailwind, Zustand)  │ ◄───────────────────────── │  REST + Socket.IO           │
└────────────────────────┘     JWT Bearer auth        │  bcrypt · helmet · rate-lim │
                                                     │  Multer (mem) → storage svc │
                                                     └──────────┬───────┬──────────┘
                                                                │       │
                                              ┌─────────────────┘       └─────────────────┐
                                              ▼                                            ▼
                                   ┌──────────────────────┐                ┌──────────────────────────┐
                                   │   MongoDB (Atlas)    │                │  Cloudinary / S3 / local │
                                   │   Users · Files ·    │                │  Object storage          │
                                   │   Folders · Shares · │                └──────────────────────────┘
                                   │   Activity · Notif.  │
                                   └──────────────────────┘
                                              ▲
                                              │ axios (HTTP, x-api-key)
                                              │
                                   ┌──────────┴───────────┐
                                   │   FastAPI ML service │
                                   │   classify · OCR ·   │
                                   │   semantic · recommend│
                                   │   scikit-learn · PIL │
                                   │   pytesseract        │
                                   └──────────────────────┘
```

## Component responsibilities

### Frontend (SPA)
- Single React 18 app served either by Vite (dev) or nginx (prod).
- Talks to the backend over `/api/*` (proxied in dev, rewritten by nginx in prod).
- Uses Zustand for auth/theme/notifications state.
- Connects to backend over Socket.IO for real-time notifications and upload progress.

### Backend (API)
- Express + Mongoose, MVC layout (routes → controllers → services → models).
- Stateless JWT-based auth. Authorization checked per-request in middleware.
- Multer keeps uploads in memory long enough to hash them (duplicate detection) and forward them to the storage provider.
- Storage abstraction lets us swap Cloudinary / S3 / local-disk via one env var with no controller changes.
- Calls the ML microservice on every upload; falls back to a heuristic categoriser if the ML service is unreachable (resilient degraded mode).
- Socket.IO authenticated by the same JWT; each user joins a private room (`user:<id>`) for push.

### ML service
- FastAPI, isolated Python process. No DB access — purely functional input → output.
- TF-IDF semantic search trained on-the-fly over the request's candidate set.
- OCR via Tesseract on image files.
- Tag extraction from filenames + image properties (aspect ratio, dominant color).
- Architecture is designed so the only thing that has to change to swap in a deep-learning classifier (CLIP / MobileNet) is the body of `services/classifier.py:classify`.

### Database
- MongoDB. One collection per model: `users`, `files`, `folders`, `shares`, `notifications`, `activitylogs`.
- Text index on `files.{name,tags,extractedText}` for fast first-pass search.
- Compound indexes on `(owner, isTrashed, createdAt)` and `(owner, hash)` for list and dedup queries.

### Object storage
- Cloudinary by default. Each file gets a unique `public_id`. For images, a 320×240 thumbnail URL is generated on upload via Cloudinary's URL signing.
- AWS S3 implementation is included but lazy-loaded so the app boots without the SDK if you don't use S3.

## Auth flow

1. Client `POST /auth/login` → server verifies bcrypt hash → returns `{ token, user }`.
2. Client stores JWT in localStorage (Zustand persistent partial).
3. Each subsequent request → `Authorization: Bearer <token>`. Middleware `requireAuth` verifies and loads `req.user`.
4. Socket.IO handshake reads the same token from `auth.token`.

## Upload flow

```
Client → POST /api/files (multipart)
         │
Backend  ├── multer keeps file in memory (max 50 MB)
         ├── SHA-256 hash for duplicate detection (per-owner)
         │       └── if duplicate: return existing record, skip storage upload
         ├── Storage service uploads to Cloudinary → { url, key, thumbnailUrl }
         ├── ML service classifies → { category, tags, extractedText }
         ├── File document persisted
         ├── User quota incremented
         ├── ActivityLog written
         └── Socket emits `file:uploaded` to the user's room
```

## Sharing model

- A `Share` document points to one `File` and either:
  - a `User` (by email; if the user doesn't exist yet, we store `sharedWithEmail` for invite), or
  - a public token (random 20-byte hex), accessible without auth at `/shares/public/:token`.
- Permission level (`view` | `download` | `edit`) is enforced server-side.

## Security

| Concern | Mitigation |
|---|---|
| Password storage | bcrypt with cost factor 12 |
| Auth | JWT (separate reset-password secret), 7d expiry |
| Rate limiting | global limiter + stricter limiter on auth/upload routes |
| Input validation | express-validator on every mutating route |
| NoSQL injection | `express-mongo-sanitize` strips `$` and `.` from inputs |
| XSS | `xss-clean` middleware + React's default escaping |
| HTTP headers | helmet (CSP, HSTS, etc.) |
| Parameter pollution | `hpp` middleware |
| File-type whitelist | upload middleware blocks executable extensions |
| Quota | per-user `storageUsedBytes` ≤ `storageQuotaBytes` checked before write |
| RBAC | `requireRole('admin')` middleware on admin routes |
| ML service auth | shared-secret `x-api-key` header, isolated network in Docker |

## Why a separate ML microservice?

For a final-year project this demonstrates **microservice architecture**, **polyglot persistence/processing**, and **language-appropriate tooling** (Python's ML ecosystem is far ahead of JS). The Node service falls back gracefully if the ML service is down — so uploads keep working even during deploys or failures.

## Trade-offs & limitations (honest list for defense Q&A)

- TF-IDF search trains on-the-fly per request. Fine for ~few thousand docs per user; a real product would use sentence-transformers + a vector DB (Qdrant / pgvector / Atlas Vector Search).
- We do not perform virus scanning. In production, integrate ClamAV or AWS Macie.
- File encryption-at-rest is delegated to the storage provider (Cloudinary / S3 do this). For end-to-end encryption you'd need a client-side encrypt step which would defeat OCR/classification.
- Soft-delete TTL is documented but not yet enforced via a cron / TTL index.
- Audit log is write-only via the API; an admin UI to export it would be a natural extension.
