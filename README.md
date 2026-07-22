# CloudVault — Cloud-Based File Storage & Sharing System (with ML)

A production-style full-stack web application for secure cloud file storage and sharing, built as a final-year Computer Science project. Combines a React + Tailwind frontend, an Express/MongoDB backend, and a Python FastAPI microservice that provides machine-learning features (smart categorisation, OCR, semantic search, recommendations).

---

## Highlights

- **Clean, modular architecture** — frontend / backend / ML microservice are independent services that communicate over HTTP/Socket.IO.
- **Real authentication** — JWT, bcrypt password hashing, password-reset email flow, role-based access control.
- **File storage abstraction** — Cloudinary by default; AWS S3 and local-disk providers are pluggable via env var.
- **Machine-learning features**
  - Smart category classification (image / video / document / pdf / audio / archive / code)
  - Duplicate detection via SHA-256 hashing
  - OCR text extraction (Tesseract) for image files
  - Filename keyword and image-property tag extraction
  - TF-IDF semantic search rerank
  - Activity-based recommendations
- **Real-time** updates via Socket.IO (notifications, upload progress, share invites).
- **Admin panel** — user management, file monitoring, activity log, system analytics.
- **Polished UI** — Tailwind CSS, Framer Motion animations, glassmorphism, dark/light theme, responsive.
- **Production-ready ops** — Docker, docker-compose, helmet, rate limiting, input validation, XSS / NoSQL injection sanitisation, swagger docs.

## Tech stack

| Layer        | Stack                                                                       |
|--------------|-----------------------------------------------------------------------------|
| Frontend     | React 18, Vite, Tailwind CSS, React Router, Zustand, Axios, Framer Motion, Chart.js, react-dropzone, Socket.IO client |
| Backend      | Node.js, Express, Mongoose, Multer, JWT, bcryptjs, Socket.IO, swagger-jsdoc |
| ML service   | Python 3.11, FastAPI, scikit-learn, Pillow, pytesseract, filetype, NumPy   |
| Database     | MongoDB                                                                     |
| Object store | Cloudinary (default) · AWS S3 · local disk                                  |

---

## Project structure

```
cloud-storage-system/
├── backend/                 # Node.js / Express API
│   ├── src/
│   │   ├── config/          # db, cloudinary
│   │   ├── controllers/     # auth, files, folders, shares, users, admin, notifications
│   │   ├── middleware/      # auth, validate, errorHandler, rateLimiter, upload
│   │   ├── models/          # User, File, Folder, Share, Notification, ActivityLog
│   │   ├── routes/          # express routers
│   │   ├── services/        # storageService (Cloudinary/S3/local), mlService, email
│   │   ├── sockets/         # Socket.IO bootstrap
│   │   ├── docs/            # Swagger config
│   │   ├── utils/           # logger, hashUtil, tokenUtil, validators
│   │   └── app.js
│   ├── scripts/seed.js
│   ├── tests/
│   ├── Dockerfile
│   ├── package.json
│   └── server.js
├── frontend/                # React + Vite + Tailwind
│   ├── src/
│   │   ├── api/             # axios clients per resource
│   │   ├── components/      # layout, ui, files, auth
│   │   ├── hooks/           # useSocket, useDebounce
│   │   ├── pages/
│   │   ├── store/           # zustand stores
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
├── ml-service/              # Python FastAPI ML microservice
│   ├── app/
│   │   ├── routes/          # classify, search, ocr
│   │   ├── services/        # classifier, semantic, ocr
│   │   └── main.py
│   ├── requirements.txt
│   └── Dockerfile
├── docs/
│   ├── API.md               # endpoint reference + curl examples
│   ├── ARCHITECTURE.md      # system architecture
│   ├── ER_DIAGRAM.md        # ER diagram description
│   ├── INSTALLATION.md      # detailed install steps
│   └── FYP_REPORT.md        # suggested report structure
├── docker-compose.yml
└── README.md
```

---

## Quick start

### Option A — Docker (recommended)

```bash
git clone <this-repo> cloudvault
cd cloudvault

# Configure environment files (defaults work for local Docker)
cp backend/.env.example backend/.env
cp ml-service/.env.example ml-service/.env
# Edit backend/.env to set CLOUDINARY_* (or set STORAGE_PROVIDER=local)

docker-compose up --build
```

After the stack boots:
- Frontend → http://localhost:5173
- API → http://localhost:5000/api/health
- Swagger → http://localhost:5000/api/docs
- ML → http://localhost:8000/health

Seed demo data:
```bash
docker-compose exec backend npm run seed
```

### Option B — Local without Docker

```bash
# 1) Backend
cd backend
cp .env.example .env       # then fill in Cloudinary creds (or use STORAGE_PROVIDER=local)
npm install
npm run dev                # http://localhost:5000

# 2) ML service (new terminal)
cd ml-service
python -m venv .venv
.venv\Scripts\activate     # Windows  (use: source .venv/bin/activate on Mac/Linux)
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

# 3) Frontend (new terminal)
cd frontend
cp .env.example .env
npm install
npm run dev                # http://localhost:5173
```

Make sure MongoDB is running locally (or update `MONGO_URI` to point to MongoDB Atlas).

Run `npm run seed` from the backend folder once to insert demo data.

---

## Demo accounts

After running the seed script, all users share the password **`Password123!`**.

| Role  | Email             | Notes                  |
|-------|-------------------|------------------------|
| admin | admin@demo.com    | Full admin panel access |
| user  | alice@demo.com    | Regular user            |
| user  | bob@demo.com      | Regular user            |
| user  | charlie@demo.com  | Regular user            |
| user  | dana@demo.com     | Regular user            |
| user  | eli@demo.com      | Regular user            |

---

## Available scripts

### Backend
- `npm run dev` — start with nodemon
- `npm start` — production start
- `npm run seed` — seed demo data
- `npm test` — run jest tests
- `npm run lint` / `npm run format`

### Frontend
- `npm run dev` — Vite dev server
- `npm run build` — production build into `dist/`
- `npm run preview`

### ML service
- `uvicorn app.main:app --reload --port 8000`

---

## Environment variables

See each service's `.env.example`. Key ones:

| Variable                      | Default                         | Notes                                          |
|-------------------------------|---------------------------------|------------------------------------------------|
| `MONGO_URI`                   | `mongodb://localhost/cloud...`  | MongoDB connection                             |
| `JWT_SECRET`                  | (set)                           | Used for access tokens                         |
| `STORAGE_PROVIDER`            | `cloudinary`                    | `cloudinary` \| `s3` \| `local`                |
| `CLOUDINARY_*`                | —                               | Required for Cloudinary                        |
| `ML_SERVICE_URL`              | `http://localhost:8000`         | Where the FastAPI service runs                 |
| `ML_SERVICE_API_KEY`          | `dev-ml-key`                    | Shared secret between Node and Python services |
| `MAX_UPLOAD_SIZE_MB`          | `50`                            | Per-file upload limit                          |
| `DEFAULT_USER_QUOTA_MB`       | `2048`                          | Per-user storage cap                           |

---

## Deployment

| Service  | Recommended host                | Notes                                              |
|----------|----------------------------------|----------------------------------------------------|
| Frontend | Vercel / Netlify                | Set `VITE_API_BASE` to backend public URL          |
| Backend  | Render / Railway / Fly.io       | Use `Dockerfile`; mount disk if `STORAGE_PROVIDER=local` |
| ML       | Render / Fly.io / Hugging Face  | Tesseract is included in the Dockerfile            |
| DB       | MongoDB Atlas (free tier)       |                                                    |
| Storage  | Cloudinary (free tier) or S3    |                                                    |

See [docs/INSTALLATION.md](docs/INSTALLATION.md) and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for details.

---

## API

Live Swagger UI at **`/api/docs`** when the backend is running. Full endpoint list in [docs/API.md](docs/API.md).

---

## License

MIT — feel free to use as a portfolio/learning project.
