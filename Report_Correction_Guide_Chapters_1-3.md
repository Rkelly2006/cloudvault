# Report Correction Guide — Aligning Chapters 1–3 to the CloudVault Code

**Goal:** make the written report describe the system that actually exists in this repository.
**Decision taken:** keep the code as-is; change the document to match it.

Your chapters describe a **Django + PostgreSQL + Amazon S3** app with a **trained Random Forest** classifier and **no OCR**. The repo is a **Node.js/Express + MongoDB + Cloudinary** app, split into **three services** (React frontend, Express backend, and a separate Python **FastAPI ML microservice**), with a **rule-based heuristic** categoriser and **working OCR**. This guide fixes that gap.

Work through it in three passes: Part A (fast global replacements), Part B (section rewrites), Part C (things to add and contradictions to remove).

---

## The real system, in one place

Use this as your reference while editing. Everything below is taken directly from the code.

| Layer | What the code actually uses |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, React Router, Zustand, Axios, **Chart.js**, react-dropzone, Framer Motion, **Socket.IO client** |
| Backend | **Node.js + Express** (CommonJS), **Mongoose/MongoDB**, Multer (in-memory), **jsonwebtoken**, **bcryptjs**, Socket.IO, helmet, express-rate-limit, express-validator, express-mongo-sanitize, xss-clean, hpp, swagger-jsdoc |
| ML service | Separate **Python FastAPI** microservice, scikit-learn, Pillow, **pytesseract (Tesseract OCR)**, `filetype`, NumPy. Auth via `x-api-key` shared secret |
| Database | **MongoDB** (collections: User, File, Folder, Share, Notification, ActivityLog) |
| Object storage | **Cloudinary by default**; Amazon S3 and local disk are pluggable via `STORAGE_PROVIDER` |
| Auth | Custom **JWT** (Bearer access token), **bcrypt** password hashing, role-based access (`user` / `admin`) |
| Real-time | Socket.IO, per-user room `user:<id>`, events like `file:uploaded`, notifications |
| Categoriser | **Rule-based heuristic**: extension map + magic-byte sniffing (`filetype`) + filename keyword tags + image colour heuristics. Falls back to a local heuristic if the ML service is down. **No trained model exists.** |
| Search | MongoDB text index on `name`, `tags`, `extractedText`, with **TF-IDF cosine reranking computed on-the-fly** in the ML service (not stored per-file vectors) |
| Dedup | **SHA-256**, per-owner, checked on every upload (`owner + hash` index); duplicate short-circuits and returns the existing record |
| Categories | `image, video, document, pdf, audio, archive, code` (+ `other` fallback). **No "Spreadsheets" category** — xlsx/csv map to `document`; **PDF is its own category** |
| Deployment | **Docker + docker-compose** (mongo + three services); suggested hosting: MongoDB Atlas + Cloudinary + Render/Fly |

Features that are **built but missing from your report**: OCR (Tesseract), an **admin panel**, **real-time notifications**, **activity-based recommendations**, per-user Socket.IO push. Aligning to code means adding these, not hiding them.

---

## Part A — Global find & replace (do these first)

These are safe, mechanical swaps. Use Word's Find & Replace (Ctrl+H). Read the "watch out" column — a few need judgement, not blind replace-all.

| Find | Replace with | Watch out |
|---|---|---|
| Django REST Framework | Express (the Node.js web framework) | Some sentences need a light rewrite, not just the term |
| Python with Django REST Framework | Node.js with the Express framework | |
| Django (standalone) | Express | Don't replace inside citations/reference titles |
| djangorestframework-simplejwt | the `jsonwebtoken` library | |
| PostgreSQL | MongoDB | Also fix "relational" → "document" nearby (see Part B) |
| relational database | document (NoSQL) database | |
| Django's PBKDF2 with SHA-256 | bcrypt | |
| PBKDF2 with SHA-256 and per-user salt | bcrypt with a per-password salt | |
| python-magic | the `filetype` library (magic-byte detection) | |
| Recharts | Chart.js | |
| Neon or Supabase | MongoDB Atlas | |
| django-ratelimit | express-rate-limit | |
| django-cors-headers | the `cors` middleware | |
| Random Forest classifier trained on TF-IDF features | rule-based heuristic categoriser | See Part B §Categorisation before doing this globally |
| presigned S3 URL | stored Cloudinary secure URL | Only where it means download/sharing links |
| presigned URL | provider file URL | |

**Storage wording (`Amazon S3`):** don't blanket-replace. S3 is still a *supported* provider, just not the default. Where the text says S3 is *the* storage layer, change it to: "Cloudinary by default, with Amazon S3 and local disk as pluggable providers selected by the `STORAGE_PROVIDER` environment variable." Where S3 appears in the literature review (Section 2.3.4) as a platform being reviewed, leave it.

**`PyPDF2` / `python-docx`:** text extraction and OCR live in the Python **ML service**, so these can stay as the extraction tools — but move them out of the "backend" description and into the ML-service description (Part B).

---

## Part B — Section rewrites (paste over the existing text)

These sections describe architecture the code doesn't have. Replace them.

### Chapter 1

**§1.3, first problem framing / §1.4.2 Objectives — technology in the objectives.**
Objective (i): change "React.js for the frontend and Django REST Framework for the backend, with PostgreSQL as the database and Amazon S3 for file storage" to:
> "…built with React.js for the frontend and Node.js/Express for the backend, with MongoDB as the database and Cloudinary as the default object-storage provider (Amazon S3 and local disk pluggable via configuration)."

Objective (ii): change "combines rule-based MIME type and extension matching with a Random Forest classifier trained on TF-IDF features" to:
> "combines rule-based MIME-type and extension matching with magic-byte detection and filename keyword tagging, assigning uploaded files into categories including Images, Videos, Documents, PDFs, Audio, Archives, and Code."

Objective (ii) categories list: replace "Documents, Images, Videos, Audio, Spreadsheets, Code Files, and Archives" with **"Images, Videos, Documents, PDFs, Audio, Archives, and Code"** (this is the actual `category` enum). Do this everywhere the seven-category list appears (§1.7.1, FR-11, §3.7, §3.11).

Objective (vi) deployment: "deploy … to cloud infrastructure" is fine; just make sure Chapter 3 names Docker/Atlas/Cloudinary, not Vercel/Neon.

**§1.6.3 Methods for each objective.** Rewrite the tech in each:
- *Objective (i):* "The backend uses Node.js with the Express framework, a minimal, unopinionated web framework for building HTTP APIs. The database is MongoDB, a document store, accessed through the Mongoose ODM. Authentication uses JSON Web Tokens (RFC 7519) issued with the `jsonwebtoken` library; passwords are hashed with bcrypt. On login the server returns a signed access token sent in the `Authorization: Bearer` header on subsequent requests, giving stateless authentication with no server-side session store."
- *Objective (ii):* describe the heuristic categoriser (extension map → magic-byte sniffing via `filetype` → filename keyword tags; image files also get colour/aspect heuristics). Note the classifier runs in a **separate FastAPI ML microservice**, and the backend falls back to a local heuristic if that service is unreachable, so uploads never fail. Keep the Llácer Luna et al. hybrid citation, but frame the trained classifier as **future work**, not as what you built.
- *Objective (iii):* text is extracted in the ML service (PyPDF2, python-docx, plus **Tesseract OCR for images/scanned pages**); files are indexed with MongoDB's text index on name/tags/extractedText; the ML service reranks candidates by **TF-IDF cosine similarity computed per request**. Keep the Zhu/Zhao citations.
- *Objective (iv):* SHA-256 via Node's `crypto`, checked per-owner on every upload — matches. Keep.
- *Objective (v):* sharing generates a public token (`publicToken`) plus optional password and expiry, and also supports direct user-to-user shares with `view`/`download`/`edit` permission. Dashboard uses **Chart.js**, not Recharts.
- *Objective (vi):* deployment is **Docker Compose** (MongoDB + three services); managed hosting via MongoDB Atlas + Cloudinary + Render/Fly.

**§1.7.2 Technology Stack.** Replace wholesale with the "real system" table above (prose form).

**§1.7.3 Features Outside Scope — CONTRADICTION.** The report lists **OCR as out of scope**, but the code ships OCR (Tesseract). Remove "optical character recognition for scanned image-based documents" from the exclusions and instead present OCR as an **included** ML feature (add a short subsection under the ML objective). Also remove "multi-tenant administrative management" from exclusions if you keep the admin panel — the repo has a full admin module. Leave genuinely-absent items (native mobile app, end-to-end encryption, real-time collaborative editing, dense/transformer search) as exclusions; those really aren't built.

### Chapter 2

- **§2.2.2 Cloud Storage:** it currently says S3 is the backend and "the Django application layer provides the folder hierarchy." Change to "Cloudinary is the default object-storage provider (S3 and local disk pluggable), and the Express application layer provides the folder hierarchy, metadata, and intelligent features."
- **§2.2.4 Web Application Architecture:** the Django/DRF paragraphs and the Mangabo/Zammetti "Django + React" framing don't match. Replace the Django/DRF/PostgreSQL paragraphs with Express + Mongoose + MongoDB. You can keep the general REST and React material. Swap the two "full-stack Django + React" textbook citations for Node/Express references, or reframe them as general full-stack background.
- **§2.4.4 Classification Algorithms — keep the literature, fix the application.** The RF/Das/Llácer Luna review is fine as *related work*. But every "in the proposed system" sentence that claims a trained Random Forest on TF-IDF features must change to the heuristic categoriser, with the trained model listed as future work.
- **§2.4.5 JWT-Based Authentication:** replace "djangorestframework-simplejwt" and the access+refresh+blacklist detail with your actual scheme: `jsonwebtoken` Bearer access token, bcrypt password hashing, `requireAuth` middleware, role check via `requireRole`. If you did not implement refresh-token rotation/blacklisting, delete that paragraph rather than claim it.
- **Table 2.2 (feature comparison):** fix the "Proposed System" column rows — "JWT-based Stateless Authentication: Yes" is fine; but any row implying S3/PostgreSQL/RF should be reworded. Add rows the code supports: **OCR (image text)**, **Real-time notifications**, **Recommendations**, **Admin panel** — these strengthen your differentiation.

### Chapter 3 — the heaviest rewrite

**§3.2.3 Analysis of the Proposed System.** "The backend hashes the password using Django's default key derivation function" → "hashes the password with bcrypt." "streams the binary content to Amazon S3" → "uploads the binary to Cloudinary (the configured storage provider)." Everywhere it implies a single Django service doing ML inline, note the **separate FastAPI ML microservice** the backend calls over HTTP.

**§3.3.4 Software Requirements (Table 3.4).** Replace the whole table:

| Component | Software | Version |
|---|---|---|
| Frontend runtime | Node.js | 18+ |
| Frontend framework | React.js | 18.x |
| Build tool | Vite | 5.x |
| Frontend styling | Tailwind CSS | 3.4+ |
| State management | Zustand | latest |
| Charts | Chart.js | latest |
| Backend runtime | Node.js | 18+ |
| Backend framework | Express | 4.21+ |
| ODM | Mongoose | 8.x |
| Auth | jsonwebtoken + bcryptjs | 9.x / 2.x |
| Uploads | Multer | 1.4 (in-memory) |
| Real-time | Socket.IO | 4.8+ |
| ML service runtime | Python | 3.11+ |
| ML framework | FastAPI | latest |
| ML libraries | scikit-learn, Pillow, pytesseract, filetype, NumPy | latest |
| Database | MongoDB | 6+ |
| Object storage | Cloudinary (default) · AWS S3 · local disk | — |
| Containerisation | Docker + docker-compose | latest |
| DB hosting | MongoDB Atlas | — |

**§3.4 System Architecture.** Rewrite from "seven Django services" to the real three-service layout:
- *Frontend (React/Vite)* → talks to the backend over REST + Socket.IO.
- *Backend (Express)* → controllers → services → Mongoose models. Services include `storageService` (Cloudinary/S3/local), `mlService` (HTTP client to the ML microservice, with heuristic fallback), `emailService`, sockets.
- *ML microservice (FastAPI)* → `/classify`, `/search`, `/ocr`, secured by `x-api-key`, **no database access**.
Keep the "single responsibility per module" idea, but map it to Express controllers/services, not Django service classes.

**§3.4.2 Deployment Architecture + Figure 3.2.** Replace Vercel/Render/Neon/S3 with: browser → frontend (nginx/Vite build) → Express backend (`:5000`, REST + Socket.IO) → MongoDB + Cloudinary; backend → FastAPI ML service (`:8000`) over HTTP. Whole stack via docker-compose.

**§3.5.4 Class Diagram + §3.6 Database Design — replace the entire relational design.** Your seven SQL tables (with `BIGSERIAL`, foreign keys, 3NF, a `ContentIndex` table and a `Category` table) do not exist. The code has **six MongoDB collections**. Replace Tables 3.5–3.12, the ER diagram, and the class diagram with these collections:

- **User** — name, email, password (bcrypt, `genSalt(12)`, hidden by default), avatar, role (`user`/`admin`), storageQuotaBytes, storageUsedBytes, isActive, lastLoginAt, resetPasswordToken + resetPasswordExpires (hashed, single-use), preferences (theme, notifications), timestamps.
- **File** — owner (ref User), folder (ref Folder, nullable), name, originalName, mimeType, sizeBytes, provider (`cloudinary`/`local`), storageKey, url, thumbnailUrl, category (enum), hash (SHA-256), tags[], extractedText, mlMetadata, views, downloads, isStarred, isTrashed, trashedAt, timestamps. Indexes: text index on (name, tags, extractedText); compound (owner, isTrashed, createdAt); compound (owner, hash).
- **Folder** — owner (ref User), name, parent (self-ref, nullable), timestamps.
- **Share** — file (ref File), owner (ref User), sharedWith (ref User, nullable), sharedWithEmail, permission (`view`/`download`/`edit`), isPublic, publicToken (unique, sparse), password (nullable), expiresAt (nullable), accessCount, lastAccessedAt, timestamps.
- **Notification** — user (ref User), type, message/payload, read flag, timestamps. *(New — not in your current report.)*
- **ActivityLog** — user (ref User, nullable), action/eventType, metadata, timestamps.

Note the differences from your current draft to call out explicitly: there is **no separate `ContentIndex`** (extracted text is a field on File); there is **no `Category` table** (category is a string enum on File); there **is** a `Notification` collection you haven't documented; the `s3_key`/`presigned URL` fields become `storageKey` + a stored `url`.

**§3.7 Machine Learning Pipeline Design.**
- *§3.7.1 Categorisation:* rewrite as the heuristic pipeline — extension lookup → magic-byte sniff (`filetype`) → filename keyword tags (stopword-filtered) → image colour/aspect tags. Drop the "1,400-file training corpus, 5-fold CV, `n_estimators=100`" content; there is no trained model. Keep Llácer Luna et al. as the future-work justification for adding one.
- *§3.7.2 Search:* rewrite as MongoDB text search + on-the-fly TF-IDF cosine rerank in the ML service. There is no stored `tfidf_vector` per file, so remove that from the schema and the diagram.
- *§3.7.3 Deduplication:* SHA-256 per-owner — mostly correct. Change the SQL `SELECT` to a Mongoose query on `{ owner, hash }`, and note the compound index.
- *§3.7.4 Training/Evaluation plan:* since there is no trained classifier, either (a) reframe it honestly as future work, or (b) if you want the RF content, that's Option B territory (rebuilding the code) — flag with your supervisor.

**§3.8 API Design.**
- Paths under `/api/*` are broadly right, but the **response envelope is different**. The code returns `{ success, message, ... }`, not `{ data, meta }` / `{ error: { code, ... } }`. Rewrite §3.8.3 to the real shape.
- Auth: if there's no `/api/auth/refresh` and no blacklist, remove those endpoints from Table 3.14 and the §3.8.2 flow.
- **Add** the endpoints you actually have: notifications (`/api/notifications`), admin (`/api/admin/*`), and the ML routes the backend proxies (`/api/ml/*`).

**§3.10 Security Design.**
- §3.10.1: bcrypt (not Django PBKDF2). Rate limiting via `express-rate-limit`. Keep constant-time compare only if bcrypt's `compare` is what you use (it is — say "bcrypt.compare").
- §3.10.3: input hardening is `express-validator` + `express-mongo-sanitize` (NoSQL-injection sanitisation) + `xss-clean` + `hpp` + `helmet`. Replace "Django ORM parameterised queries / SQL injection" with "Mongoose ODM + express-mongo-sanitize prevent NoSQL injection." File-type validation uses `filetype`, not python-magic.
- §3.10.4: CORS via the `cors` middleware. HTTPS terminated by the host/reverse proxy (nginx in the frontend Dockerfile).
- Table 3.15: swap "SQL injection / parameterised queries" for "NoSQL injection / express-mongo-sanitize + Mongoose"; swap "python-magic" for "filetype"; swap "PBKDF2 600,000 iterations" for "bcrypt".

---

## Part C — Additions and contradictions checklist

Tick these off:

- [ ] **Remove OCR from the "out of scope" list (§1.7.3)** and add it as an implemented ML feature. It's built (Tesseract, `ml-service/app/services/ocr.py`).
- [ ] **Add the admin panel** to scope, features, ER model (role field + admin routes), and the use-case diagram (Admin actor). It's built.
- [ ] **Add real-time notifications** (Socket.IO, `Notification` collection, `user:<id>` rooms) to architecture, features, and the data model.
- [ ] **Add recommendations** (activity-based) to the ML/feature list — there's a `recommend` path in the ML integration.
- [x] **Auth is email/password only** (bcrypt + JWT). Google OAuth has been removed from the codebase — there is no `googleId`, `authProvider`, or `google-auth-library`. Your report describing only email/password is correct; do **not** add Google OAuth.
- [ ] **Add the ML microservice** as a first-class component everywhere architecture is described. It's the most distinctive part of your build and currently absent from the report.
- [ ] **Fix the category set** to Images, Videos, Documents, PDFs, Audio, Archives, Code (+ Other). Delete "Spreadsheets" as a top-level category.
- [ ] **Replace every "Random Forest / trained classifier" application claim** with the heuristic categoriser; keep the RF literature as related work + future work.
- [ ] **Replace the whole relational DB chapter** (ER, 7 tables, data dictionary, class diagram) with the 6 MongoDB collections.
- [ ] **Fix the API response envelope** to `{ success, message, ... }`.
- [ ] **Fix deployment** to Docker + Atlas + Cloudinary.
- [ ] **Fix charts** to Chart.js.

---

## One honest caveat

Aligning to code means dropping the trained Random Forest and the relational-database design — some of the most academically weighty material in your draft. If your supervisor specifically expects a trained ML model and a normalised relational schema, the alternative is to add those to the **code** (train a small scikit-learn classifier in the ML service; that's a realistic addition without switching the whole stack) rather than delete them from the report. That's a middle path worth a five-minute conversation before you finalise.
