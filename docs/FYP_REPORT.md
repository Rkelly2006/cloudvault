# Final Year Project — Report Structure

A suggested outline for the written component of the FYP submission. Each section ends with the page count typical for a 60–80 page CS report.

## 1. Front matter (5 pages)
- Title page (project title, your name, supervisor, institution, year)
- Declaration of originality
- Acknowledgements
- Abstract (~250 words: problem, approach, results)
- Table of contents, list of figures, list of tables

## 2. Introduction (4–6 pages)
- Motivation: why personal/team cloud storage matters; gaps in existing solutions.
- Problem statement.
- Project aim and objectives (numbered).
- Scope and limitations.
- Report outline.

## 3. Literature Review (8–12 pages)
- Existing solutions: Google Drive, Dropbox, OneDrive, ownCloud, NextCloud, Tresorit.
- Comparison table: features, ML capabilities, pricing, openness.
- Research on machine learning for file management:
  - Image classification (CNNs, MobileNet, CLIP).
  - OCR (Tesseract, AWS Textract, Google Vision).
  - Recommender systems (collaborative filtering vs content-based).
  - TF-IDF and semantic search.
  - Duplicate detection algorithms (hashing, perceptual hashing).
- Cloud storage architectures: object storage vs filesystem, multi-tenancy, CDN.

## 4. Requirements Analysis (6–8 pages)
- Stakeholders & user personas.
- Functional requirements (FR1, FR2, ...) — auth, upload, sharing, ML, admin.
- Non-functional requirements — performance, security, usability, scalability.
- Use case diagrams (Login, Upload, Share, Admin moderation).
- User stories.

## 5. System Design (10–14 pages)
- Architectural overview (use `docs/ARCHITECTURE.md`).
- Technology choices and justification.
- Component diagram, sequence diagrams for key flows.
- Database design — ER diagram (`docs/ER_DIAGRAM.md`), normalisation rationale.
- API design — REST endpoints summary, request/response shapes (`docs/API.md`).
- UI / UX design — wireframes, design system, dark/light theme.
- Security design — JWT, RBAC, helmet, validation, rate limiting.

## 6. Implementation (12–16 pages)
- Project structure and module layout.
- Backend: Express setup, MVC, middleware pipeline.
- Frontend: React + Vite + Tailwind; routing; state management with Zustand; Socket.IO integration.
- ML microservice: FastAPI; classifier with extension+magic-bytes hybrid; TF-IDF search; OCR pipeline; tag extraction.
- Storage abstraction: how the same code targets Cloudinary, S3, or local disk.
- Duplicate detection: SHA-256, why it's per-user, edge cases.
- Real-time: Socket.IO authentication, per-user rooms.
- Code snippets for the most interesting/novel parts.

## 7. Machine Learning Module (6–8 pages)
- Smart categorisation algorithm: dataflow, fallback heuristic, accuracy estimate on demo set.
- OCR: tesseract preprocessing, language config.
- Filename NLP: stopword removal, tokenisation, top-k tag selection.
- Semantic search: TF-IDF cosine similarity vs naive substring match.
- Recommendations: tag frequency profiling.
- Limitations and future ML upgrades (CLIP, embeddings DB).

## 8. Testing (5–7 pages)
- Testing strategy: unit / integration / manual.
- Unit tests: Jest + Supertest (auth, upload pipeline).
- Manual test cases (sign up, upload, share, admin) — table form.
- Browser / device compatibility table.
- Performance: load test on `/api/files` (Apache Bench or k6).
- Security checks: helmet headers, rate-limit verification, JWT expiry, role escalation attempts.

## 9. Deployment (3–5 pages)
- Containerisation with Docker.
- Cloud deployment plan (Vercel + Render + Atlas + Cloudinary).
- CI/CD considerations (GitHub Actions stub).
- Monitoring & logging plan.

## 10. Results & Evaluation (4–6 pages)
- Screenshots of the running system (dashboard, file manager, admin).
- Validation against requirements — mapping each FR to evidence.
- Performance numbers (response times, classification latency).
- User testing feedback (if you ran small studies).

## 11. Conclusion (3–4 pages)
- Summary of achievements.
- Lessons learned (technical + project-management).
- Future work — CLIP-based zero-shot tagging, vector search, mobile app, end-to-end encryption.

## 12. Back matter
- References (use IEEE or Harvard; include Express docs, MongoDB docs, scikit-learn paper, etc.).
- Appendices:
  - A: Full API reference (`docs/API.md`).
  - B: Sample seed data.
  - C: Project setup instructions (`docs/INSTALLATION.md`).
  - D: User manual / screenshots.
  - E: Source-code listings for critical modules.

## Defense / viva-voce tips

- Be ready to draw the architecture from memory.
- Practice a 10-minute demo: register → upload → see ML category → share with admin → admin panel.
- Prepare answers for: *why this stack?*, *what would you change for production?*, *how does the ML fall back?*, *how is the system secured?*, *what are the limits of TF-IDF here?*
- Bring a backup video of the demo in case Wi-Fi fails.
