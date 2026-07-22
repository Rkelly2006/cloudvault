# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

CloudVault is a three-service cloud file-storage app (a final-year CS project): a **React/Vite frontend**, an **Express/MongoDB backend**, and a **Python/FastAPI ML microservice**. The services are independent and communicate over HTTP + Socket.IO. There is no shared package/workspace — each service has its own dependencies and is built/run separately.

## Commands

Run these from within each service's directory.

### Backend (`backend/`)
- `npm run dev` — start with nodemon (http://localhost:5000)
- `npm start` — production start
- `npm test` — Jest (`--detectOpenHandles --forceExit`)
- Run a single test: `npx jest tests/auth.test.js` (or `npx jest -t "<test name>"`)
- `npm run seed` — seed demo data (all demo users share password `Password123!`; `admin@demo.com` is the admin)
- `npm run lint` / `npm run format`

> Tests **skip themselves** unless `MONGO_URI_TEST` is set (see `tests/auth.test.js`). To actually exercise DB-backed tests, set `MONGO_URI_TEST` to a throwaway Mongo instance.

### Frontend (`frontend/`)
- `npm run dev` — Vite dev server (http://localhost:5173)
- `npm run build` — production build to `dist/`
- `npm run lint` — `eslint src --ext js,jsx`

### ML service (`ml-service/`)
- `uvicorn app.main:app --reload --port 8000` (after `pip install -r requirements.txt` in a venv)

### Full stack
- `docker-compose up --build` — boots mongo + all three services. Seed afterward with `docker-compose exec backend npm run seed`.

## Architecture

### Service boundaries & ports
- Frontend `:5173` → Backend `:5000` (`/api/*` REST + Socket.IO) → MongoDB + object storage.
- Backend `:5000` → ML service `:8000` over HTTP (axios, `x-api-key` shared-secret auth).
- In **dev**, `vite.config.js` proxies `/api` and `/socket.io` to `:5000`, so the frontend always uses relative URLs. In **prod**, `frontend/nginx.conf` does the equivalent rewrite. Don't hardcode the backend origin in frontend code.

### Backend (MVC: routes → controllers → services → models)
- Entry: `server.js` boots HTTP server + Socket.IO + Mongo. `src/app.js` composes the Express app and exports `{ app, attachSockets }` (app is imported directly by tests).
- Models: `User, File, Folder, Share, Notification, ActivityLog` (one Mongo collection each). Text index on `files.{name,tags,extractedText}`; compound indexes on `(owner, isTrashed, createdAt)` and `(owner, hash)`.
- All API routes are mounted under `/api/*` in `app.js`. Auth is stateless JWT (`Authorization: Bearer`), verified per-request in middleware; Socket.IO reads the same token from the handshake and joins each user to a private `user:<id>` room for push.

### Storage abstraction (`services/storageService.js`)
Single env var `STORAGE_PROVIDER` switches between `cloudinary` (default), `s3`, and `local` with no controller changes. Each provider implements `upload(buffer, opts) → { url, key, thumbnailUrl, resourceType }` and `remove(key)`. Provider clients are **lazy-constructed on first use** so the app boots without (e.g.) AWS creds. `local` writes to `backend/uploads/` and serves via `/static`.

### ML integration & graceful degradation (`services/mlService.js`)
The backend calls the ML service on **every upload** to classify files. **Critical:** if the ML service is unreachable, `mlService.js` falls back to a local heuristic categoriser (`heuristicCategory`) so uploads never block or fail. `semanticSearch` and `recommend` similarly degrade to returning the unranked/empty input. When changing ML behavior, preserve these fallbacks.

### Upload flow (the central pipeline)
`POST /api/files` (multipart) → Multer keeps the file **in memory** → SHA-256 hash for **per-owner duplicate detection** (duplicate short-circuits, returns existing record, skips storage upload) → storage upload → ML classify → persist `File` doc → increment user quota → write `ActivityLog` → Socket emits `file:uploaded` to the user's room.

### ML service (`ml-service/app/`)
FastAPI, **no DB access** — purely functional input→output. `main.py` wires routers (`classify`, `search`, `ocr`) behind a `verify_api_key` dependency (set `ML_SERVICE_API_KEY=""` to disable auth). TF-IDF semantic search is trained **on-the-fly per request** over the candidate set. To swap in a deep-learning classifier, the intended single touch-point is the body of `services/classifier.py`.

### Frontend (`frontend/src/`)
React 18 + Zustand for state (`store/authStore`, `themeStore`, `notificationStore` — auth token persisted to localStorage). API calls go through per-resource axios clients in `api/`. Real-time via `hooks/useSocket.js`. Routing/pages in `pages/`, shared UI in `components/`.

## Conventions
- Backend is CommonJS (`require`); frontend is ESM (`type: module`). Keep each consistent with its service.
- API responses follow `{ success, message, ... }`; the 404 and error handler in `app.js` set this shape.
- Env config lives per-service in `.env` (copy from each `.env.example`). Key vars: `STORAGE_PROVIDER`, `CLOUDINARY_*`, `ML_SERVICE_URL`, `ML_SERVICE_API_KEY`, `MAX_UPLOAD_SIZE_MB` (default 50), `DEFAULT_USER_QUOTA_MB`.

## Reference docs
`docs/ARCHITECTURE.md` (system design + honest trade-offs), `docs/API.md` (endpoints + curl), `docs/ER_DIAGRAM.md`, `docs/INSTALLATION.md`. Live Swagger at `/api/docs` when the backend runs.
