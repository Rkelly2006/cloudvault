# ER Diagram — Logical Data Model

(MongoDB is document-oriented, but we still model relationships explicitly via ObjectId references and document the implied schema like an ER diagram for the report.)

```
            ┌─────────────────────┐
            │       USER          │
            │─────────────────────│
            │ _id (PK)            │
            │ name                │
            │ email (unique)      │
            │ password (bcrypt)   │
            │ avatar              │
            │ role: user|admin    │
            │ storageQuotaBytes   │
            │ storageUsedBytes    │
            │ isActive            │
            │ lastLoginAt         │
            │ preferences {...}   │
            │ createdAt           │
            └─────────┬───────────┘
                      │ 1
                      │
            ┌─────────┼─────────────────────────────────────────────────┐
            │         │                                                 │
            │ owns N  │                                                 │ owns N
            │         ▼                                                 ▼
            │   ┌─────────────────────────┐               ┌─────────────────────────┐
            │   │        FOLDER           │               │         FILE            │
            │   │─────────────────────────│   ◄───────────│─────────────────────────│
            │   │ _id (PK)                │  folder (FK)  │ _id (PK)                │
            │   │ owner (FK→User)         │               │ owner (FK→User)         │
            │   │ name                    │               │ folder (FK→Folder, null)│
            │   │ parent (FK→Folder, null)│               │ name, originalName      │
            │   │ color                   │               │ mimeType, sizeBytes     │
            │   │ isStarred, isTrashed    │               │ provider, storageKey,url│
            │   │ createdAt               │               │ thumbnailUrl            │
            │   └────────┬────────────────┘               │ category (enum)         │
            │            │ (self-reference: parent)        │ hash (sha-256)          │
            │            │                                 │ tags [string]           │
            │            │                                 │ extractedText           │
            │            ▼                                 │ mlMetadata {}           │
            │       (subfolders)                           │ views, downloads        │
            │                                              │ isStarred, isTrashed    │
            │                                              │ trashedAt, createdAt    │
            │                                              └────────┬────────────────┘
            │                                                       │ 1
            │                                                       │
            │                                                       │ has N
            │                                                       ▼
            │                                              ┌──────────────────────────┐
            │                                              │         SHARE            │
            │                                              │──────────────────────────│
            │                                              │ _id (PK)                 │
            │                                              │ file (FK→File)           │
            │                                              │ owner (FK→User)          │
            │                                              │ sharedWith (FK→User, null)│
            │                                              │ sharedWithEmail          │
            │                                              │ permission: view|download│
            │                                              │             |edit         │
            │                                              │ isPublic                 │
            │                                              │ publicToken (unique)     │
            │                                              │ password (hashed, null)  │
            │                                              │ expiresAt                │
            │                                              │ accessCount              │
            │                                              │ lastAccessedAt           │
            │                                              │ createdAt                │
            │                                              └──────────────────────────┘
            │
            │ receives N
            ▼
   ┌───────────────────────────┐         ┌──────────────────────────────┐
   │      NOTIFICATION         │         │       ACTIVITY_LOG           │
   │───────────────────────────│         │──────────────────────────────│
   │ _id (PK)                  │         │ _id (PK)                     │
   │ user (FK→User)            │         │ user (FK→User, null)         │
   │ type: share|upload|       │         │ action (enum)                │
   │       system|storage|     │         │ target, targetId             │
   │       comment             │         │ meta {}                      │
   │ title, message            │         │ ip, userAgent                │
   │ link                      │         │ createdAt                    │
   │ read                      │         └──────────────────────────────┘
   │ meta {}                   │
   │ createdAt                 │
   └───────────────────────────┘
```

## Relationships summary

| From | To | Cardinality | FK field |
|------|------|-------------|----------|
| User | Folder | 1:N (owns) | `Folder.owner` |
| User | File   | 1:N (owns) | `File.owner` |
| Folder | Folder | 1:N (self, parent) | `Folder.parent` |
| Folder | File | 1:N (contains) | `File.folder` |
| File | Share | 1:N | `Share.file` |
| User | Share | 1:N (owner) | `Share.owner` |
| User | Share | 0:N (recipient) | `Share.sharedWith` |
| User | Notification | 1:N | `Notification.user` |
| User | ActivityLog | 0:N | `ActivityLog.user` |

## Indexes

| Collection | Index | Purpose |
|---|---|---|
| `users` | `{email:1}` unique | Login lookup |
| `users` | `{role:1}` | Admin filter |
| `files` | `{owner:1, isTrashed:1, createdAt:-1}` | List queries |
| `files` | `{owner:1, hash:1}` | Duplicate detection |
| `files` | text `{name,tags,extractedText}` | Search first-pass |
| `folders` | `{owner:1, parent:1, name:1}` | Tree traversal |
| `shares` | `{publicToken:1}` unique sparse | Public link lookup |
| `shares` | `{owner:1, file:1, sharedWith:1}` | Share queries |
| `notifications` | `{user:1, read:1}` | Unread filter |
| `activitylogs` | `{user:1, createdAt:-1}` | History feed |
