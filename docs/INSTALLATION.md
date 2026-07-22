# Installation Guide

## Prerequisites

| Requirement     | Version             | Notes                                                  |
|------------------|---------------------|--------------------------------------------------------|
| Node.js          | 18+ (LTS 20 ideal) | for backend & frontend                                 |
| Python           | 3.10 – 3.12         | for the ML microservice                                |
| MongoDB          | 6.0+                | local install or MongoDB Atlas connection              |
| Docker           | 24+ (optional)      | for the one-command full-stack launch                  |
| Tesseract OCR    | 5+ (optional)       | for OCR endpoint; bundled in the ML Docker image      |

---

## 1. Cloudinary setup (default storage provider)

1. Create a free account at [cloudinary.com](https://cloudinary.com).
2. Copy your **Cloud Name**, **API Key**, **API Secret** from the dashboard.
3. Paste them into `backend/.env`:
   ```env
   STORAGE_PROVIDER=cloudinary
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   CLOUDINARY_FOLDER=cloudvault
   ```

> Don't want to set up Cloudinary? Set `STORAGE_PROVIDER=local` and files will be stored on disk under `backend/uploads/`. Good enough for a defense demo.

## 2. MongoDB

- **Local:** install MongoDB Community Edition; the default URI `mongodb://127.0.0.1:27017/cloud_storage_system` works out of the box.
- **Atlas:** create a free M0 cluster, allow IP access, create a DB user, copy the connection string into `MONGO_URI`.

## 3. Backend

```bash
cd backend
cp .env.example .env
# Edit .env — at minimum set JWT_SECRET to a long random string
npm install
npm run dev
```

## 4. ML microservice

```bash
cd ml-service
python -m venv .venv
.venv\Scripts\activate      # Windows
# OR: source .venv/bin/activate  on Mac/Linux
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

If you want OCR to work locally (not just inside the Docker image), install Tesseract:
- **Windows:** download from [UB Mannheim](https://github.com/UB-Mannheim/tesseract/wiki) and set `TESSERACT_CMD=C:\Program Files\Tesseract-OCR\tesseract.exe` in `ml-service/.env`.
- **macOS:** `brew install tesseract`
- **Ubuntu/Debian:** `sudo apt-get install tesseract-ocr`

## 5. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## 6. Seed demo data

```bash
cd backend
npm run seed
```

This creates 1 admin + 5 demo users (password `Password123!`), folders, ~30 demo files, sample shares, notifications, and activity logs.

---

## Verifying the install

After starting all three services:

```bash
curl http://localhost:5000/api/health
curl http://localhost:8000/health
```

Both should return `{"status":"ok",...}`. Then visit http://localhost:5173 and sign in with `admin@demo.com / Password123!`.

---

## Troubleshooting

| Symptom | Likely cause / fix |
|---|---|
| `MongoServerError: connect ECONNREFUSED` | MongoDB isn't running, or `MONGO_URI` is wrong |
| Uploads fail with 401 from Cloudinary | wrong API key/secret/cloud name; check exact values |
| `ML classify unavailable` in backend logs | ML service isn't running on `ML_SERVICE_URL`; this is non-fatal — the backend falls back to heuristic categorisation |
| OCR returns empty string | Tesseract isn't installed or `TESSERACT_CMD` path is wrong — empty string is intentional fallback |
| CORS errors in browser | set `CLIENT_URL` in `backend/.env` to the frontend origin |
| `EADDRINUSE` on port 5000/5173/8000 | another process is using the port; change `PORT`/`VITE_PORT`/`ML_SERVICE_PORT` |
