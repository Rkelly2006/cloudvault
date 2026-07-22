# CloudVault — Final-Year Project Execution Handbook

**Student:** Wilberforce · **Project:** A Web Application for Cloud-Based File Storage & Sharing Using Machine Learning
**Stack:** React 18 (Vite) · Node.js/Express · MongoDB · Cloudinary · Python FastAPI ML service · Socket.IO · Docker
**Methodology:** Design Science Research (DSR) with Agile iterations
**Document type:** Master execution plan for delivering the dissertation (Chapters 1–5) and the web application **in parallel**.

---

## 0. How to use this handbook

Read Sections 1–3 once, fully. After that, you live in three places day to day:

1. The **Weekly Timeline** (Section 9) — tells you what to touch this week.
2. The **Daily Workflow** (Section 10) — tells you how to spend each day.
3. The **Trackers** (Section 11) — you update these every day; they are your source of truth.

Everything else (phase detail, chapter rewrite plan, dev roadmap, risk register) is reference material you consult when you start a new phase or hit a decision point.

### Working assumptions (change these and the plan rescales)

| Assumption | Value | If yours differs |
|---|---|---|
| Total working window | 14 weeks | Tell me your real deadline; I re-map the weekly timeline |
| Effort | ~20–25 hrs/week (~4 hrs/day × 5 + weekend catch-up) | Fewer hours → cut Phase 3 scope and Admin features first |
| Codebase | A substantial scaffold already exists (Express + Mongo + Cloudinary + FastAPI) | If starting from zero, add ~2 weeks to Phases 5–6 |
| Supervisor cadence | Review every 2 weeks | Align review gates (Section 12) to your real meeting dates |
| Chapters 1–3 | Drafted and now code-aligned | They need targeted improvement, not a rewrite (see verdict below) |

### Honest verdict on Chapters 1–3 (your direct question)

They do **not** need a full rewrite. After the code-alignment work they are structurally sound and technically consistent with the codebase. What they still need is **targeted improvement**, not reconstruction:

- Supervisor sign-off on scope and methodology (highest priority — do not polish prose before this).
- Front matter + auto-generated Table of Contents, List of Figures, List of Tables.
- A plagiarism + AI-writing pass (Section 8, per-chapter checklist).
- Verification that every promise in the methodology (Chapter 3) is something you will actually build and evaluate — because Chapter 4/5 must report against it.
- Language/tone polish and citation cross-checks.

Treat Chapters 1–3 as **~80% done, needing verification and finishing**, not rewriting. Your energy belongs in the application and Chapters 4–5.

---

## 1. Guiding principles (the whole philosophy in six rules)

1. **Document at the moment of building, never after.** The day you finish a feature is the day you screenshot it, note the test result, and paste two sentences into the relevant chapter. Retro-documentation is where marks and weeks are lost.
2. **The methodology (Chapter 3) is a contract.** You already wrote what you will build and how you will evaluate it. Build exactly that. Every deviation must be reflected back into Chapter 3 the same week.
3. **Vertical slices, not horizontal layers.** Ship one feature end-to-end (DB → API → UI → test → screenshot → doc) before starting the next. A half-built auth + half-built upload = nothing demoable. One complete auth flow = a demo.
4. **Evidence is a deliverable.** Screenshots, test logs, SUS responses, and performance numbers are project artefacts. Capture them into a dated `/evidence` folder the instant they exist. Chapter 4 is assembled from this folder, not re-created.
5. **Git is your safety net and your evidence trail.** Commit small, commit often, push daily. Your commit history is proof of independent work and a rollback path.
6. **Protect the core scope; defer everything else.** The examinable core is: auth, upload→categorise→store, dedup, content search, sharing, dashboard, and the ML evaluation. Admin, notifications, recommendations, OCR are valuable but are the first things to cut if time runs short.

---

## 2. Phase map and dependencies

Phases are **not** strictly sequential. The diagram shows what must finish before what, and what runs in parallel (nodes on the same rank run together).

```mermaid
flowchart TD
    P0[Phase 0: Audit & Planning] --> P1[Phase 1: Review Existing Work]
    P1 --> P2[Phase 2: Improve Chapters 1-3]
    P1 --> P4[Phase 4: Dev Environment]
    P4 --> P5[Phase 5: Backend]
    P4 --> P3[Phase 3: App Scope Freeze]
    P3 --> P5
    P5 --> P6[Phase 6: Frontend]
    P5 --> P7[Phase 7: Feature Integration]
    P6 --> P7
    P7 --> P8[Phase 8: Testing + Continuous Docs]
    P2 -. feeds .-> P8
    P8 --> P9[Phase 9: Chapters 4 & 5]
    P9 --> P10[Phase 10: Final Refinement]
    P10 --> P11[Phase 11: Presentation]

    classDef research fill:#dbeafe,stroke:#2563eb;
    classDef dev fill:#dcfce7,stroke:#16a34a;
    classDef gate fill:#fef9c3,stroke:#ca8a04;
    class P0,P1,P2,P9 research;
    class P3,P4,P5,P6,P7 dev;
    class P8,P10,P11 gate;
```

**Key parallelism (memorise this):**

- Chapter 2/3 improvement (P2, research) runs **alongside** Backend/Frontend build (P5/P6, dev). They are different muscles and rarely block each other.
- Testing (P8) is **not** a final phase — it starts the week you finish your first feature and runs continuously.
- Chapter 4 (Results) is **assembled continuously** from the evidence folder, then finalised in P9. You do not "start" Chapter 4; you accrete it.

---

## 3. The phases in detail

Each phase below gives Objectives · Deliverables · Step-by-step tasks · Dependencies · Why now · Exit checklist · Common mistakes.

### Phase 0 — Project Audit & Planning (Week 1, ~½ week)

**Objectives:** Know exactly what exists, what's promised, and what's missing. Set up your tracking system before writing a line of new code.

**Deliverables:** Populated trackers (Section 11); a one-page scope statement; a running project board; a green "it builds and runs" checkpoint.

**Step-by-step:**
1. Read Chapters 1–3 end-to-end once, marking every *promise* (every "the system shall / the project will evaluate"). These become your feature list and test list.
2. Clone/verify the repo. Run `docker-compose up --build`; seed with `docker-compose exec backend npm run seed`. Confirm the three services boot and `http://localhost:5173` loads.
3. Fill the **Feature Tracker** and **Chapter Tracker** (Section 11) from the promises in step 1.
4. Set up a Kanban board (GitHub Projects, Trello, or a Notion board) with columns: Backlog · This Week · In Progress · In Review · Done.
5. Create folders in the repo: `/evidence/screenshots`, `/evidence/tests`, `/evidence/performance`, `/evidence/sus`, `/dissertation`.
6. Confirm Git remote, branch strategy (Section: Appendix A), and that `.env` files are gitignored.

**Dependencies:** None. This is the entry point.

**Why now:** You cannot plan parallel work until you know the true gap between "promised in Ch1–3" and "exists in code." Skipping this causes scope drift later.

**Exit checklist:**
- [ ] Stack boots locally and seeds successfully
- [ ] Every Chapter-3 functional requirement is a row in the Feature Tracker
- [ ] Kanban board exists with the first week populated
- [ ] `/evidence` structure created and committed
- [ ] You can articulate your scope in three sentences

**Common mistakes:** Starting to code before auditing; not getting the existing stack to run first (you'll waste days later assuming code works when an env var is missing).

---

### Phase 1 — Understand & Review Existing Work (Week 1, parallel with P0)

**Objectives:** Build an accurate mental model of the codebase and a gap list between doc and code.

**Deliverables:** An architecture walkthrough note (1–2 pages, for yourself and your viva); a prioritised gap list.

**Step-by-step:**
1. Trace one request end-to-end in code: a file upload. Follow `fileRoutes → fileController → mlService + storageService → File model → socket emit`. Write the path down in your own words.
2. Trace auth: `authRoutes → authController → tokenUtil → auth middleware`. Note it's a single 7-day JWT + bcrypt (matches your doc now).
3. Open the ML service (`ml-service/app`) and read `classifier.py`, `semantic.py`, `ocr.py`. Confirm what's real (heuristic categoriser, TF-IDF rerank, Tesseract OCR) vs. aspirational.
4. Produce a **gap list**: for each Chapter-3 feature, mark `works / partial / missing / needs-verification`.
5. Identify the 3 riskiest unknowns (e.g., "does OCR actually run in Docker?", "does the ML rerank return sensible order?") and schedule spikes for them in Week 2.

**Dependencies:** Phase 0 (stack running).

**Why now:** You are working in parallel, so you must know which features are "verify + polish" vs "build." This prevents rebuilding things that already work and over-trusting things that don't.

**Exit checklist:**
- [ ] You can draw the architecture from memory (viva requirement anyway)
- [ ] Gap list complete with status per feature
- [ ] Top-3 technical risks identified with a spike planned

**Common mistakes:** Assuming generated/scaffolded code works because it exists. Verify by running, not by reading.

---

### Phase 2 — Improve Chapters 1–3 (Weeks 2–7, continuous, parallel with dev)

This phase is large and gets its own dedicated roadmap in **Section 7**. In the phase map it runs the whole first half of the project, in parallel with Phases 4–7. Do it in small weekly slices (2–4 hrs/week), not in one block.

**Objectives:** Bring Chapters 1–3 to submission quality and keep them synced as the code evolves.

**Deliverables:** Verified, polished Chapters 1–3; front matter; auto-generated TOC/List of Figures/List of Tables; plagiarism + AI-pass report.

**Dependencies:** Phase 1 gap list; supervisor availability.

**Why now (and why spread out):** Chapter 3 is a contract for the build, so it must be reviewed early (Week 2–3). But polishing prose is low-value until the build confirms the methodology holds — so final polish waits until Weeks 6–7. Spreading it prevents a demoralising "rewrite marathon."

**Exit checklist:** See the per-chapter final checklists in Section 7.

**Common mistakes:** Polishing grammar before the supervisor has approved scope/methodology; letting the code drift from Chapter 3 without updating the chapter the same week.

---

### Phase 3 — Web Application Scope Freeze ("improve only if needed, keep it simple") (Week 2)

**Objectives:** Lock a deliberately modest, examinable feature set. Explicitly decide what you will *not* build.

**Deliverables:** A signed-off (by you + supervisor) **Scope Freeze document** with a MoSCoW list.

**Step-by-step:**
1. Classify every feature as **Must / Should / Could / Won't** (see table). Must = examinable core. Won't = written down so it can't creep back.
2. For anything the code already does that adds complexity without marks (e.g., Google OAuth you're removing), **cut it** and note it in Chapter 3's exclusions.
3. Agree the list with your supervisor before building.

| MoSCoW | Features |
|---|---|
| **Must** | Register/login (JWT+bcrypt), upload→categorise→store, SHA-256 dedup, content search (Mongo text + TF-IDF rerank), folders, tokenised sharing, dashboard, ML evaluation (RQ1–RQ4) |
| **Should** | Trash/restore, starred, notifications (Socket.IO), OCR for images |
| **Could** | Admin panel, recommendations, dark mode |
| **Won't (this project)** | Google OAuth, real-time collaborative editing, native mobile app, E2E encryption, dense/transformer search |

**Dependencies:** Phase 1 gap list.

**Why now:** Scope creep is the #1 killer of capstone projects. Freezing early, in writing, is your defence. It also stabilises Chapter 3 so you can finalise it.

**Exit checklist:**
- [ ] MoSCoW list written and supervisor-approved
- [ ] "Won't" items reflected in Chapter 3 scope section
- [ ] Google OAuth removed from code and doc (as you decided)

**Common mistakes:** Leaving scope implicit; saying "yes" to a cool idea mid-build without moving something else to Won't.

---

### Phase 4 — Prepare Development Environment (Week 2)

**Objectives:** A reproducible, one-command dev environment and a clean Git workflow so you never lose work or time.

**Deliverables:** Working local + Docker environments; `.env.example` files filled; seed script working; Git branching + commit convention adopted; a "runbook" note.

**Step-by-step:**
1. Confirm both run modes: Docker (`docker-compose up`) and local (backend `npm run dev`, ml `uvicorn`, frontend `npm run dev`).
2. Fill every `.env` from `.env.example`; get real Cloudinary + MongoDB Atlas (free tier) credentials so you can deploy later without surprises.
3. Verify the ML service auth (`ML_SERVICE_API_KEY`) handshake works backend→ML.
4. Adopt Git conventions (Appendix A): feature branches, Conventional Commits, daily push.
5. Write a 1-page **runbook**: how to start each service, seed data, run tests, common errors.

**Dependencies:** Phase 0.

**Why now:** Environment friction compounds daily. Fix it once, up front. Getting Atlas + Cloudinary now avoids a deployment scramble in Week 12.

**Exit checklist:**
- [ ] `docker-compose up` boots all three services + Mongo clean
- [ ] Seed script creates demo users; you can log in as `admin@demo.com`
- [ ] Cloudinary + Atlas credentials tested
- [ ] Git branch strategy in use; `.env` gitignored
- [ ] Runbook committed

**Common mistakes:** Committing secrets; developing only in Docker then discovering local (or prod) breaks; leaving deployment accounts until the end.

---

### Phase 5 — Backend Development / Verification (Weeks 2–6, parallel with P6)

**Objectives:** Every Must-have API endpoint works, is validated, and returns the `{success, message, ...}` envelope. Because a scaffold exists, this is **verify → fix → extend**, not build-from-zero.

**Deliverables:** Verified endpoints (auth, files, folders, shares, search, dashboard); passing integration tests for the upload pipeline and auth; ML integration confirmed with graceful fallback.

**Step-by-step (order matters — dependencies flow downward):**
1. **Auth** (register, login, me, logout, forgot/reset). Verify JWT issue/verify, bcrypt hashing, rate limiting. Write/confirm Jest+Supertest tests. → *unblocks everything*
2. **Storage + upload pipeline**: Multer in-memory → SHA-256 → dedup check → Cloudinary upload → ML classify → persist File → quota → socket. Verify each step; confirm ML fallback when the ML service is down.
3. **Files CRUD**: list (paginated), get, rename/move (PATCH), soft-delete, restore, download, stats.
4. **Folders CRUD** (nested).
5. **Search**: Mongo text index query → ML `/search` rerank → threshold. Verify ordering is sensible.
6. **Shares**: create (public token + permission + expiry + optional password), public resolve, list, revoke.
7. **Dashboard aggregation** (storage, category counts, activity).
8. **Should/Could** (only after Musts green): notifications, admin, recommendations, OCR path.

**Dependencies:** Phase 4 (env). Auth blocks all authed endpoints. Upload pipeline blocks search/dashboard evidence.

**Why now:** Backend is the spine; the frontend and all evaluation evidence depend on it. Verifying it early de-risks the whole project.

**Exit checklist per endpoint (Definition of Done):**
- [ ] Happy path works via curl/Postman
- [ ] Input validation + error envelope correct
- [ ] Auth/ownership enforced (no cross-user access)
- [ ] At least one automated test (for auth + upload, mandatory)
- [ ] One screenshot or log saved to `/evidence`

**Common mistakes:** Building UI for an unverified endpoint; skipping the ML-down fallback test (it's a headline feature of your architecture and a likely viva question); no tests for the upload pipeline (Chapter 8/Testing needs them).

---

### Phase 6 — Frontend Development (Weeks 3–8, parallel with P5)

**Objectives:** Each Must-have screen consumes a verified endpoint and matches your wireframes (Figures 3.15–3.20).

**Deliverables:** Working pages — Landing/Auth, Dashboard (Chart.js), Files browser, Upload, Search, Share modal; Socket.IO live updates; responsive layout.

**Step-by-step (build the screen only after its endpoint is green in P5):**
1. Auth pages + Zustand auth store + protected routes.
2. App shell: sidebar, topbar, routing.
3. Files browser + FileCard + category badges + folder tree.
4. Upload dropzone (react-dropzone) + progress + duplicate-warning modal.
5. Search page + relevance display.
6. Share modal (permission/expiry/password + copy link).
7. Dashboard (Chart.js pie + bar) from `/dashboard` endpoints.
8. Notifications (Socket.IO) → then Admin (Could).

**Dependencies:** Corresponding P5 endpoint must be green. Auth store blocks all protected pages.

**Why now:** Runs in parallel with backend but always one step behind the matching endpoint. This is your vertical-slice engine.

**Exit checklist per screen:**
- [ ] Consumes real endpoint (no mock data left)
- [ ] Loading + error + empty states handled
- [ ] Matches the wireframe intent
- [ ] Screenshot captured to `/evidence/screenshots` with a dated filename
- [ ] Works at mobile + desktop breakpoints

**Common mistakes:** Building all screens against mock data then integrating at the end (integration hell); forgetting empty/error states (examiners click everything); not screenshotting when the screen is fresh and populated with seed data.

---

### Phase 7 — Feature Integration (Weeks 6–9)

**Objectives:** The slices become one coherent product; cross-feature flows work (upload → appears in dashboard counts → searchable → shareable).

**Deliverables:** End-to-end demo script that works without errors; real-time updates verified; consistent error handling across the app.

**Step-by-step:**
1. Walk the **demo path** end-to-end: register → upload (see category) → search by content → share with expiry → open share in incognito → check dashboard updates live. Fix every seam.
2. Verify Socket.IO events propagate (upload in one tab shows in another).
3. Normalise error handling and toasts across pages.
4. Confirm quota, trash/restore, and folder moves behave under real use.
5. Record a **backup demo video** now (Wi-Fi insurance for the viva).

**Dependencies:** Enough of P5+P6 slices done (auth, upload, search, share, dashboard).

**Why now:** Integration reveals the seams that unit-level work hides. Doing it mid-project (not at the end) leaves time to fix them.

**Exit checklist:**
- [ ] The full demo script runs start-to-finish with zero console errors
- [ ] Real-time update demonstrated
- [ ] Backup demo video recorded and stored
- [ ] Screenshots of each integrated flow in `/evidence`

**Common mistakes:** Leaving integration to the final week; no backup video; inconsistent error UX that looks unfinished to examiners.

---

### Phase 8 — Testing While Continuing Documentation (Weeks 4–11, continuous)

**Objectives:** Build the evidence base for Chapters 8/4 (Testing/Results) as you go, and run the ML evaluations that answer RQ1–RQ4.

**Deliverables:** Unit/integration tests (Jest+Supertest); manual test-case table; browser/device matrix; performance numbers; RQ1–RQ4 evaluation results; SUS study data.

**Step-by-step:**
1. **Continuous:** every feature merged gets a manual test-case row (ID, steps, expected, actual, pass/fail) in a spreadsheet under `/evidence/tests`.
2. **Automated:** keep auth + upload pipeline tests green (`MONGO_URI_TEST` set).
3. **RQ1 (search):** build the 50-doc labelled set + 20 queries; measure P@5, MAP, response time. Save raw data.
4. **RQ2 (categorisation):** 200-file labelled set across the 7 categories; measure accuracy + per-category precision/recall (confusion matrix).
5. **RQ3 (dedup):** controlled batch with byte-identical + near-identical files; measure detection rate, false positives, storage saving.
6. **RQ4 (usability):** recruit 15–20 testers; run the scenario; collect SUS + free-text. (Ethics/consent per Chapter 3.12.)
7. **Performance:** load-test `/api/files` (k6 or Apache Bench); record latencies.
8. **Security checks:** helmet headers, rate-limit, JWT expiry, role-escalation attempt — record outcomes.

**Dependencies:** Features must exist before they're tested; RQ4 needs a deployed or stable build; RQ1–RQ3 need the pipelines working.

**Why now:** Testing is continuous, not terminal. If you leave RQ4 (human study) to the last week, you will not get enough participants. Start recruiting by Week 8.

**Exit checklist:**
- [ ] Auth + upload automated tests pass
- [ ] Manual test-case table populated (aim ≥ 25 cases)
- [ ] RQ1–RQ3 data collected and saved raw
- [ ] SUS study run with ≥15 participants; consent forms filed
- [ ] Performance + security results recorded

**Common mistakes:** Treating testing as a Week-13 activity; running the SUS study too late to get participants; not saving *raw* data (examiners may ask to see it); no confusion matrix for categorisation.

---

### Phase 9 — Complete Chapters 4 & 5 (Weeks 10–12)

**Objectives:** Assemble Results & Evaluation (Ch4) and Conclusion (Ch5) from the evidence folder, mapped explicitly to RQ1–RQ4.

**Deliverables:** Chapter 4 (results vs each RQ, screenshots, tables, charts, discussion); Chapter 5 (achievements, limitations, future work).

**Step-by-step:**
1. Chapter 4 skeleton = one section per RQ + a "system walkthrough" section using your `/evidence/screenshots`.
2. For each RQ: state the metric, show the table/chart, interpret honestly (including where TF-IDF underperforms on synonyms, per your Ch3 limitations).
3. Map every functional requirement (FR-01…FR-29) to evidence (validation table).
4. Chapter 5: summarise achievements against aim/objectives; lessons learned; future work (the "Could/Won't" list becomes future work — CLIP tagging, dense retrieval, mobile app).
5. Update Chapter 3 if any late deviation occurred (keep the contract honest).

**Dependencies:** Phase 8 evidence. This is why Phase 8 runs early and continuously.

**Why now:** Because the evidence is ready. If you followed principle #4, Chapter 4 is 60% pre-assembled.

**Exit checklist:**
- [ ] Every RQ answered with data + interpretation
- [ ] FR→evidence validation table complete
- [ ] Screenshots captioned and referenced in text
- [ ] Limitations stated honestly (matches Ch3)
- [ ] Chapter 5 maps back to Chapter 1 objectives

**Common mistakes:** Reporting only positive results (examiners trust honest limitations more); screenshots with no captions or no in-text reference; forgetting the FR→evidence mapping.

---

### Phase 10 — Final Project Refinement (Weeks 12–13)

**Objectives:** One coherent, consistent, submission-ready dissertation + a stable deployed app.

**Deliverables:** Merged Chapters 1–5 with unified formatting; regenerated TOC/List of Figures/List of Tables; deployed live app + backup video; final code freeze + tagged release.

**Step-by-step:**
1. Merge chapters into one document; apply consistent heading styles, caption styles, numbering.
2. Regenerate TOC, List of Figures, List of Tables (Word auto-fields).
3. Full plagiarism + AI-writing pass (Section 8) on the whole document.
4. Deploy: frontend (static/nginx), backend + ML (Render/Fly), Mongo (Atlas), Cloudinary. Smoke-test the live URL.
5. Freeze code: tag a release, ensure README + INSTALLATION are accurate, push everything.
6. Proofread aloud once (catches what silent reading misses).

**Dependencies:** Phases 2 and 9 complete.

**Why now:** Consistency and deployment are end-game tasks that need everything else stable first.

**Exit checklist:** See Section 12 "Final submission readiness gate."

**Common mistakes:** Manual TOC that mismatches the document; deploying for the first time the night before (deploy in Week 12); forgetting to tag/backup the final code.

---

### Phase 11 — Presentation Preparation (Weeks 13–14)

**Objectives:** A confident 10–15 minute defence with a rehearsed live demo and a backup video.

**Deliverables:** Slide deck; rehearsed demo; anticipated-questions sheet; backup video + offline copy of the app.

**Step-by-step:**
1. Build slides: problem → gap → objectives/RQs → architecture (your Figure 3.1) → demo → results (RQ1–RQ4) → limitations → future work.
2. Rehearse the live demo on the exact machine/network you'll use. Time it.
3. Prepare answers for the predictable questions: *why this stack? how does the ML fall back? how is it secured? what are TF-IDF's limits here? what would you change for production? why MongoDB over SQL?*
4. Practise the whole talk 3× out loud, ideally once to another person.
5. Prepare the backup video and a local-only run in case Wi-Fi dies.

**Dependencies:** Phase 10 (stable app + finished document).

**Why now:** Last, because it presents the finished whole. But start the slide skeleton in Week 12 so it's not rushed.

**Exit checklist:** See Section 12 "Presentation readiness gate."

**Common mistakes:** First live-demo attempt during the actual viva; slides that re-read the report instead of telling a story; no backup for network failure.

---

## 4. Review gates (do not pass without these)

| Gate | When | Pass condition |
|---|---|---|
| **G1 — Scope & Methodology** | End of Week 2 | Supervisor approves MoSCoW + Chapter 3 methodology; stack runs locally |
| **G2 — Core Backend** | End of Week 6 | Auth + upload pipeline + search verified and tested |
| **G3 — Demoable Product** | End of Week 9 | Full demo path runs end-to-end; backup video exists |
| **G4 — Evidence Complete** | End of Week 11 | RQ1–RQ4 data collected; SUS study done |
| **G5 — Document Complete** | End of Week 12 | Chapters 1–5 drafted; TOC/lists generated |
| **G6 — Submission Ready** | End of Week 13 | Deployed app + final PDF + plagiarism pass clear |
| **G7 — Defence Ready** | Week 14 | Rehearsed demo + slides + Q&A sheet |

---

## 5. Web Application Development Roadmap (per feature)

### 5.1 Build order and module dependencies

Build in this order because each layer unblocks the next. Never build a UI for an endpoint that isn't green.

```mermaid
flowchart LR
    ENV[Env + Git + Seed] --> DB[(DB models verified)]
    DB --> AUTH[Auth API]
    AUTH --> MW[Ownership + validation middleware]
    MW --> UPL[Upload pipeline]
    UPL --> DEDUP[Dedup]
    UPL --> ML[ML classify + OCR]
    UPL --> FILES[Files CRUD]
    FILES --> FOLD[Folders]
    UPL --> SRCH[Search index + rerank]
    FILES --> SHARE[Sharing]
    FILES --> DASH[Dashboard aggregation]
    AUTH --> FEAUTH[FE: Auth pages + store]
    FEAUTH --> SHELL[FE: App shell]
    FILES --> FEFILES[FE: Files browser]
    UPL --> FEUP[FE: Upload]
    SRCH --> FESRCH[FE: Search]
    SHARE --> FESHARE[FE: Share modal]
    DASH --> FEDASH[FE: Dashboard charts]
    DASH --> NOTIF[Notifications - Should]
    NOTIF --> ADMIN[Admin - Could]
```

### 5.2 Planning → Deployment checklist (top level)

| Stage | Output | Where it lives in the doc |
|---|---|---|
| Planning | MoSCoW scope freeze | Ch1 scope, Ch3 |
| Requirements analysis | FR-01…FR-29, NFRs | Ch3 §3.3 (already written) |
| System design | Architecture, sequence, DFD | Ch3 §3.4–3.5 (figures done) |
| Database design | 6 Mongo collections, indexes | Ch3 §3.6 (done) |
| Architecture | 3-service layout | Ch3 §3.4, Fig 3.1–3.2 |
| Backend | Verified endpoints | Ch6 Implementation |
| Frontend | Working screens | Ch6 Implementation |
| Auth | JWT + bcrypt | Ch6, Ch3 §3.10 security |
| Dashboard | Chart.js views | Ch6, Ch4 screenshots |
| Core features | Upload/search/dedup/share | Ch6, Ch7 ML module |
| Admin/User features | Panels | Ch6 |
| Validation | express-validator, sanitisation | Ch6, Ch3 §3.10 |
| Testing | Jest + manual + RQ evals | Ch8, Ch4 |
| Deployment | Live URL + Docker | Ch9 |
| Documentation | Continuous | All chapters |

### 5.3 Feature specifications (Definition of Done for each)

For each feature: **Purpose · Why it exists · Depends on · Build order · Done when · Test · Document.**

**F1 — Authentication (register/login/logout/reset)**
- *Purpose:* controlled access; identity for ownership.
- *Why:* every other feature is scoped to a user; security is examinable (RQ-adjacent, Ch3 §3.10).
- *Depends on:* User model, tokenUtil, bcrypt.
- *Order:* first.
- *Done when:* register→login→access protected route→logout works; wrong password rejected; token expiry enforced; rate limiting active.
- *Test:* Jest+Supertest (register, login, bad login, protected-route-without-token); manual reset-password.
- *Document:* Ch6 (auth flow), Ch3 §3.10 (already), evidence: login screenshot + test log.

**F2 — Upload pipeline (the spine)**
- *Purpose:* get a file in, fingerprinted, categorised, stored, indexed.
- *Why:* it's the core of the system and touches dedup, ML, storage, search — your most examinable flow.
- *Depends on:* F1, storageService, mlService, File model.
- *Order:* second.
- *Done when:* upload persists a File with correct category/hash/url; ML fallback works when ML service is off; quota increments; socket event emits.
- *Test:* integration test for the pipeline; manual: upload each of the 7 category types and confirm the badge.
- *Document:* Ch6 (pipeline), Ch7 (ML), evidence: upload screenshot + category screenshots + fallback log.

**F3 — Duplicate detection (SHA-256, per-owner)**
- *Purpose:* stop byte-identical re-uploads.
- *Why:* RQ3; a headline "intelligent" feature.
- *Depends on:* F2, (owner,hash) index.
- *Order:* with F2.
- *Done when:* re-uploading an identical file returns the duplicate warning; a 1-byte-changed file does not.
- *Test:* RQ3 controlled batch (detection rate, false positives, storage saving).
- *Document:* Ch7, Ch4 (RQ3 results), evidence: duplicate-warning screenshot + RQ3 data.

**F4 — Content search (Mongo text + TF-IDF rerank)**
- *Purpose:* find files by words inside them.
- *Why:* RQ1; the productivity thesis of Ch1.
- *Depends on:* F2 (extractedText populated), ML `/search`.
- *Order:* after F2.
- *Done when:* a query returns relevant files ranked sensibly above a threshold.
- *Test:* RQ1 (P@5, MAP, response time) on the 50-doc set.
- *Document:* Ch7, Ch4 (RQ1), evidence: search screenshot + RQ1 data.

**F5 — Folders (nested)**
- *Purpose:* organisation.
- *Depends on:* F1.
- *Done when:* create/rename/move/delete + nesting works; files show under folders.
- *Test:* manual cases.
- *Document:* Ch6, evidence: browser screenshot.

**F6 — Tokenised sharing**
- *Purpose:* share a file with someone without an account.
- *Why:* application-level security contribution (Ch3 §3.10.2).
- *Depends on:* F2, Share model.
- *Done when:* create link (permission/expiry/optional password) → open in incognito → correct access; revoke → 404; expiry respected.
- *Test:* manual matrix (view vs download vs edit; expired; wrong password).
- *Document:* Ch6, evidence: share-modal + public-view screenshots.

**F7 — Dashboard (Chart.js)**
- *Purpose:* at-a-glance storage, categories, activity.
- *Depends on:* F2 (data to aggregate).
- *Done when:* pie (categories) + bar (activity) + stat cards reflect real data.
- *Test:* manual (upload then confirm counts update).
- *Document:* Ch6, Ch4 (walkthrough), evidence: dashboard screenshot with real data.

**F8 — Notifications (Should), F9 — Admin (Could), F10 — Recommendations (Could), F11 — OCR (Should)**
- Build only after F1–F7 are green and documented. Each still needs: done-criteria, one test, one screenshot. If Week 9 arrives and Musts aren't fully evidenced, **cut these** and move them to Ch5 future work.

---

## 6. Parallel Execution Matrix

The core of your "both at once" request. Each row is a research task paired with the dev task that produces its evidence, plus the shared deliverable.

| Research / Dissertation task | Parallel Development task | Shared deliverable |
|---|---|---|
| Verify Ch2 (existing systems, citations) | Set up env + verify DB models | Confirmed stack; Ch2 citation list |
| Finalise Ch3 §3.6 DB design | Verify/adjust Mongo collections + indexes | ER diagram matches code |
| Finalise Ch3 methodology (pipelines) | Verify upload → categorise → dedup pipeline | Pipeline works = methodology true |
| Write/verify Ch3 §3.10 security | Implement auth + validation + rate limit | Security controls demonstrable |
| Draft Ch6 Implementation (auth) | Build auth API + FE auth pages | Auth screenshots + test log |
| Draft Ch6 (upload) + Ch7 (ML) | Build upload pipeline + ML classify | Category screenshots + fallback log |
| Draft Ch7 (search) | Build search + rerank | Search screenshot |
| Write Ch8 testing strategy | Write Jest tests + manual cases | Test matrix + passing tests |
| Write Ch4 RQ1 method | Run RQ1 search evaluation | P@5/MAP/latency table |
| Write Ch4 RQ2 method | Run RQ2 categorisation eval | Accuracy + confusion matrix |
| Write Ch4 RQ3 method | Run RQ3 dedup eval | Detection/FP/saving table |
| Write Ch4 RQ4 + ethics | Run SUS study (15–20 users) | SUS scores + consent forms |
| Draft Ch9 deployment | Deploy to Render/Fly/Atlas/Cloudinary | Live URL + screenshots |
| Write Ch5 conclusion | Code freeze + tag release | Tagged repo + future-work list |

---

## 7. Chapters 1–3 Improvement Roadmap

Run this in weekly slices (Phase 2). For **each** chapter, work the same 15-point checklist. Do the high-value items (structure, methodology-vs-code, citations) before the low-value ones (grammar polish).

### 7.0 The universal per-chapter checklist

| # | Check | What "good" looks like |
|---|---|---|
| 1 | Verify claims vs reality | Every technical claim matches the code (already done in sync; re-verify after each build change) |
| 2 | Structural completeness | All expected sections present; logical flow |
| 3 | Citation verification | Every in-text cite exists in References and vice-versa; no orphans |
| 4 | Reference formatting | One consistent style (APA/IEEE per dept); alphabetical/numeric as required; DOIs valid |
| 5 | Grammar & spelling | Grammarly/LanguageTool pass; read aloud once |
| 6 | Academic tone | No contractions, no "you", hedged claims, third person or consistent voice |
| 7 | Formatting | Consistent headings, spacing, font, justification, caption style |
| 8 | Consistency | Same term for the same thing throughout (e.g., "categoriser" not sometimes "classifier") |
| 9 | Figures | Numbered, captioned, referenced in text, legible, code-accurate (done) |
| 10 | Tables | Numbered, captioned, referenced, no gaps (done — 3.1–3.15) |
| 11 | Numbering | Sequential figures/tables/sections; cross-refs resolve |
| 12 | Cross-references | "As shown in Figure X / Table Y / Section Z" all point correctly |
| 13 | Plagiarism reduction | Paraphrase + cite; quote sparingly; run Turnitin-style check (Section 8) |
| 14 | AI-writing reduction | De-slop: vary sentences, remove filler, add your specifics (Section 8) |
| 15 | Supervisor expectations | Matches your dept's rubric and your supervisor's stated preferences |

### 7.1 Chapter 1 (Introduction) — specifics

- **Verify:** aim/objectives/RQs align (you now have §1.4.3 RQs — good). Objectives map to features you'll actually build.
- **Usually needs:** tightening the problem statement; ensuring scope matches the frozen MoSCoW; confirming significance claims are defensible.
- **Watch:** statistics with citations (Statista/Gartner/Coveo) must have correct years and live sources.
- **Final checklist:** aim ↔ objectives ↔ RQs ↔ scope all consistent; every stat cited; contribution stated modestly and specifically.

### 7.2 Chapter 2 (Literature Review) — specifics

- **Verify:** every cited work is real, recent (2020–2026), and actually says what you claim. This is the #1 place examiners probe.
- **Usually needs:** stronger synthesis (compare/contrast, not just summary); the comparison table (Table 2.2) reflecting your final feature set; the gap statement tying directly to your contribution.
- **Citation verification:** cross-check all ~20 references; verify DOIs resolve; confirm venues (journal/conference) are stated correctly.
- **Final checklist:** each theme has a synthesis sentence; comparison table current; gaps → your project explicit; no uncited claims; no orphan references.

### 7.3 Chapter 3 (Methodology & Design) — specifics

- **Verify (most important):** the methodology is a contract with your build. Walk each pipeline (categorisation, search, dedup) against the code. Anything you won't build must move to future work now.
- **Usually needs:** confirming the ER/class/DFD figures match the six collections (done); confirming API table matches routes (done); confirming security controls are real (bcrypt, rate-limit, sanitisation).
- **Consistency:** categories list, permission enums (view/download/edit), and the 7-category set must be identical everywhere.
- **Final checklist:** every FR is buildable; every figure code-accurate; every table numbered without gaps; RQs ↔ evaluation methodology ↔ Chapter 4 plan all aligned; DSR phases mapped (Table 3.15).

### 7.4 Front matter + generated lists (Phase 10)

- Title page, declaration of originality, acknowledgements, abstract (~250 words: problem, approach, results), then TOC, List of Figures, List of Tables.
- **Generate the three lists automatically in Word** (use Heading styles + Insert Caption), so numbers stay correct after edits. Provide me your title-page details (name, matric no., supervisor, degree, dept, month/year) and I can draft the front matter for you.

---

## 8. Plagiarism & AI-writing reduction

Two different problems, two different fixes. Do both before submission and keep the reports as evidence.

### 8.1 Plagiarism reduction (similarity)

- Paraphrase in your own words, then cite the source. Never paste-and-lightly-edit.
- Quote directly only for definitions, and keep quotes under ~25 words with quotation marks + citation.
- Every table/figure adapted from a source needs "Adapted from (Author, Year)".
- Run a Turnitin (or your dept's) similarity check **early** (Week 6, on Ch1–3) and again on the full document (Week 12). Aim for your dept's threshold (commonly < 15–20%).
- Common false positives: references list, standard definitions, your own repeated terminology — these are usually fine; focus on prose blocks flagged as matching a single source.

### 8.2 AI-writing detection reduction (de-slop)

Your chapters were partly drafted with AI help. Examiners increasingly run AI-detectors and, more importantly, recognise the "voice." Reduce the tells:

| AI tell | Fix |
|---|---|
| Uniform sentence length/rhythm | Vary: mix short punchy sentences with longer ones |
| Filler ("it is important to note", "in today's world", "plays a crucial role") | Delete outright |
| Over-hedging + over-listing everything in threes | Cut to what matters; break the rule-of-three habit |
| Vague claims with no specifics | Add YOUR numbers, YOUR file names, YOUR results, YOUR decisions |
| Perfectly balanced "on one hand/on the other" everywhere | Take a position; you built this, you have opinions |
| Em-dashes and "moreover/furthermore" density | Reduce; use plain connectors |

**Best de-slop move:** inject project-specific detail only you could know — "in our 200-file test set the `document` category absorbed CSV files, which inflated its recall to 0.94 while `code` sat at 0.81." AI can't fake your data. Specificity is the strongest anti-AI-voice signal and also raises marks.

**Process:** run each chapter through a read-aloud pass; where it sounds like a press release, rewrite in your voice. A grammar tool + your own edits beats blindly trusting an AI-detector score (they have high false-positive rates — don't panic over a number, fix the voice).

---

## 9. Weekly Timeline (14 weeks)

Realistic at ~20–25 hrs/week. Research and dev run in parallel every week. Milestones map to the review gates (Section 4).

```mermaid
gantt
    dateFormat  X
    axisFormat  W%s
    section Research
    Audit + review Ch1-3        :a1, 0, 2
    Improve Ch2/Ch3 (slices)    :a2, 1, 6
    Draft Ch6/Ch7 as built      :a3, 3, 8
    Assemble Ch4 evidence       :a4, 5, 11
    Write Ch4 + Ch5             :a5, 9, 12
    Final doc + lists           :a6, 11, 13
    section Development
    Env + scope freeze          :d1, 1, 3
    Backend verify/extend       :d2, 2, 6
    Frontend build              :d3, 3, 8
    Integration                 :d4, 6, 9
    Testing + RQ evals          :d5, 4, 11
    Deploy                      :d6, 11, 13
    section Defence
    Slides + rehearse           :p1, 12, 14
```

| Week | Research focus | Dev focus | Est. hrs | Milestone / Gate | Likely blocker |
|---|---|---|---|---|---|
| **1** | Audit Ch1–3; extract promises; gap list | Get stack running; seed; trackers set up | 22 | Audit done | Env won't boot |
| **2** | Improve Ch3 methodology; supervisor prep | Scope freeze (MoSCoW); env hardened; **auth** | 24 | **G1: Scope+Method** | Supervisor slot |
| **3** | Improve Ch2; draft Ch6 (auth) | Auth FE; **upload pipeline**; DB verified | 24 | Auth demoable | ML service handshake |
| **4** | Draft Ch7 (categorisation); Ch8 test plan | Dedup + ML classify; **start Jest tests** | 24 | First tests green | Cloudinary config |
| **5** | Draft Ch6 (files/folders) | Files CRUD + folders FE; **RQ1 dataset build** | 23 | Files browser works | Text extraction gaps |
| **6** | Ch2/Ch3 polish; **similarity check Ch1–3** | Search + rerank; dashboard API | 24 | **G2: Core Backend** | Rerank quality |
| **7** | Draft Ch7 (search); citations pass | Dashboard charts; **sharing** | 23 | Search + dashboard | Chart data shape |
| **8** | Draft Ch6 (sharing/dashboard) | Share modal; notifications; **recruit SUS testers** | 22 | Sharing works | Finding testers |
| **9** | Ch4 skeleton per RQ | **Integration**; backup demo video; admin (if time) | 24 | **G3: Demoable** | Integration seams |
| **10** | Write Ch4 RQ1–RQ3 from data | **Run RQ1–RQ3 evals**; bug-fix | 24 | Evidence flowing | Eval data messy |
| **11** | Write Ch4 RQ4; ethics writeup | **Run SUS study**; performance + security tests | 24 | **G4: Evidence done** | Low participation |
| **12** | Write Ch5; merge Ch1–5 | **Deploy** live; smoke test | 24 | **G5: Doc complete** | First-time deploy |
| **13** | Full plagiarism/AI pass; front matter; TOC/lists | Code freeze + tag; README/INSTALL | 22 | **G6: Submission ready** | Formatting drift |
| **14** | Proofread; abstract final | Slides; **rehearse demo ×3**; Q&A sheet | 18 | **G7: Defence ready** | Nerves; Wi-Fi |

> If your real window is shorter than 14 weeks: compress by (a) cutting Should/Could features first, (b) shrinking the SUS study to 12 testers, (c) reducing RQ1 to 30 docs/15 queries. Never cut: auth, upload pipeline, dedup, search, sharing, dashboard, and the four RQ evaluations.

---

## 10. Ideal Daily Workflow

Protect deep-focus blocks. Documentation happens **while** the feature is fresh, not later.

| Block | Activity | Why |
|---|---|---|
| **Morning (fresh mind)** | Development — the hardest coding task of the day (one feature slice) | Peak focus for problem-solving |
| **Midday (30 min)** | Document what you just built: 3–5 sentences into the relevant chapter + capture screenshots/logs into `/evidence` | Zero-rework documentation |
| **Afternoon** | Lighter dev (styling, wiring, small fixes) + write tests for the morning's feature | Consolidate the slice |
| **Late afternoon (45 min)** | Research writing: improve one chapter section OR draft implementation notes | Keeps dissertation moving daily |
| **Evening (short)** | Update trackers; commit + push; write tomorrow's top-3 tasks | Momentum + safety net |

**Weekly rhythm:**
- **Monday:** plan the week from the timeline; move cards to "This Week".
- **Wed (mid-week catch-up):** are you on track for the week's milestone? Re-plan if not.
- **Friday (review session):** demo your week's slice to yourself; update all trackers; back up.
- **Every 2 weeks:** supervisor meeting — bring the demo + the chapters touched. Send an agenda 24h before.

**Rules:** commit every working session; never end a day with broken `main`; if a feature isn't done, it stays on a branch. One feature in progress at a time.

---

## 11. Progress Trackers

Keep these in one spreadsheet (`/evidence/trackers.xlsx`) with a tab per tracker, or a Notion database. Update daily. Below are the schemas + starter rows.

### 11.1 Completion tracker (overall %)
| Area | Weight | % done | Notes |
|---|---|---|---|
| Chapters 1–3 | 20% | 80 | needs supervisor sign-off + polish |
| Backend | 20% | 0 | verify scaffold first |
| Frontend | 15% | 0 | |
| Testing + RQ evals | 15% | 0 | |
| Chapters 4–5 | 15% | 0 | assemble from evidence |
| Deployment | 5% | 0 | |
| Presentation | 10% | 0 | |

### 11.2 Milestone tracker
| Gate | Target week | Status (Not started / On track / At risk / Done) | Date hit |
|---|---|---|---|
| G1 Scope+Method | 2 | | |
| G2 Core Backend | 6 | | |
| G3 Demoable | 9 | | |
| G4 Evidence done | 11 | | |
| G5 Doc complete | 12 | | |
| G6 Submission ready | 13 | | |
| G7 Defence ready | 14 | | |

### 11.3 Priority tracker (MoSCoW live view)
| Item | Priority | Status | This week? |
|---|---|---|---|
| Auth | Must | | |
| Upload pipeline | Must | | |
| Dedup | Must | | |
| Search | Must | | |
| Sharing | Must | | |
| Dashboard | Must | | |
| RQ1–RQ4 evals | Must | | |
| Notifications | Should | | |
| OCR | Should | | |
| Admin | Could | | |
| Recommendations | Could | | |

### 11.4 Risk tracker (live — see Section 13 for the full register)
| Risk | Likelihood | Impact | Status | Mitigation in place? |
|---|---|---|---|---|

### 11.5 Bug tracker
| ID | Feature | Description | Severity (Blocker/High/Med/Low) | Status | Fixed in commit |
|---|---|---|---|---|---|

### 11.6 Documentation tracker
| Chapter/Section | Draft | Reviewed | Figures in | Polished | Final |
|---|---|---|---|---|---|
| Ch1 | ✔ | | ✔ | | |
| Ch2 | ✔ | | ✔ | | |
| Ch3 | ✔ | | ✔ | | |
| Ch4 | | | | | |
| Ch5 | | | | | |
| Front matter | | | n/a | | |

### 11.7 Chapter tracker (readiness)
| Chapter | Content complete | Code-synced | Citations checked | Plagiarism pass | AI-voice pass | Supervisor OK |
|---|---|---|---|---|---|---|
| 1 | ✔ | ✔ | | | | |
| 2 | ✔ | ✔ | | | | |
| 3 | ✔ | ✔ | | | | |
| 4 | | | | | | |
| 5 | | | | | | |

### 11.8 Feature tracker (Definition of Done per feature)
| Feature | Built | Validated | Tested | Screenshot | Documented | Done |
|---|---|---|---|---|---|---|
| Auth | | | | | | |
| Upload pipeline | | | | | | |
| Dedup | | | | | | |
| Search | | | | | | |
| Folders | | | | | | |
| Sharing | | | | | | |
| Dashboard | | | | | | |
| Notifications | | | | | | |
| Admin | | | | | | |

### 11.9 Testing tracker
| Test ID | Type (Unit/Integration/Manual/RQ/Perf/Security) | Target | Expected | Result | Evidence file |
|---|---|---|---|---|---|
| RQ1 | RQ | Search P@5/MAP/latency | thresholds | | /evidence/... |
| RQ2 | RQ | Categorisation accuracy | ≥ target | | |
| RQ3 | RQ | Dedup detection/FP/saving | | | |
| RQ4 | RQ | SUS ≥ 70 | | | |

---

## 12. Quality Control & Readiness Gates

Run the relevant checklist before each review gate. Nothing passes a gate with an unchecked box.

### Academic quality
- [ ] Every claim cited or evidenced; no orphan references
- [ ] Consistent citation style; DOIs resolve
- [ ] Figures/tables numbered, captioned, referenced (no gaps)
- [ ] Cross-references resolve
- [ ] Objectives ↔ RQs ↔ results all aligned
- [ ] Similarity < dept threshold; AI-voice reduced

### Code quality
- [ ] Lint passes (`npm run lint` FE + BE)
- [ ] No secrets in repo; `.env` gitignored
- [ ] Consistent error envelope `{success, message}`
- [ ] Ownership enforced on every resource endpoint
- [ ] README + INSTALLATION accurate; app boots from clean clone
- [ ] Meaningful commit history (independent-work evidence)

### Testing quality
- [ ] Auth + upload pipeline automated tests pass
- [ ] ≥ 25 manual test cases documented
- [ ] RQ1–RQ4 raw data saved
- [ ] Performance + security checks recorded

### Documentation quality
- [ ] Every built feature has a screenshot + a chapter mention
- [ ] Evidence folder organised and dated
- [ ] FR → evidence validation table complete (Ch4)

### Supervisor-review readiness
- [ ] Agenda sent 24h before
- [ ] Demo works on your machine right now
- [ ] Specific questions/decisions prepared
- [ ] Chapters touched since last meeting attached

### Presentation readiness
- [ ] Deck tells a story (problem → gap → solution → results), not a report re-read
- [ ] Live demo rehearsed ×3 on the real machine
- [ ] Backup video + offline app ready
- [ ] Q&A sheet for the predictable questions

### Final submission readiness
- [ ] Chapters 1–5 merged, consistent formatting
- [ ] TOC + List of Figures + List of Tables auto-generated and correct
- [ ] Front matter complete (title, declaration, abstract, acknowledgements)
- [ ] Live URL works; repo tagged; backup of everything (doc + code + evidence) in 2 places
- [ ] PDF exported and re-checked (figures render, no broken layout)

---

## 13. Risk Management

| # | Risk | Likelihood | Impact | Prevention | Contingency |
|---|---|---|---|---|---|
| R1 | **Scope creep** | High | High | Frozen MoSCoW (Phase 3); every new idea forces a Won't swap | Cut Should/Could immediately |
| R2 | **Losing documentation/evidence** | Med | High | `/evidence` folder + daily push + cloud backup | Re-capture from seeded demo |
| R3 | **Feature delays cascade** | High | Med | Vertical slices; Musts first; weekly milestone check | Drop the feature to Ch5 future work |
| R4 | **Citation/reference problems** | Med | High | Verify all cites in Week 2 + 6; reference manager (Zotero) | Remove unverifiable claims |
| R5 | **Poor architecture / rework** | Low | High | Follow existing 3-service design; don't add complexity | Revert to last good tag |
| R6 | **Missing testing evidence** | Med | High | Test-as-you-build; testing tracker | Reserve Week 10–11 buffer |
| R7 | **Incomplete screenshots** | Med | Med | Screenshot at feature completion, seeded data | Re-run app, re-capture |
| R8 | **Poor Git management** | Med | High | Branch strategy; commit daily; never force-push main | Restore from remote/tag |
| R9 | **Last-minute debugging** | High | High | Integration in Week 9, not Week 13; backup video | Demo the video |
| R10 | **Low SUS participation** | Med | Med | Recruit from Week 8; incentivise; keep session ≤ 25 min | Report with n as a stated limitation |
| R11 | **First-time deploy fails** | Med | High | Deploy in Week 12; get Atlas/Cloudinary early (Week 2) | Demo locally; state deployment as future step |
| R12 | **AI-voice / plagiarism flag** | Med | High | De-slop pass; similarity check early; inject your data | Rewrite flagged sections in your voice |

---

## Appendix A — Git workflow

- Branches: `main` (always working) · `feat/<name>` per feature · optional `dev` integration branch.
- Commit style (Conventional Commits): `feat: add share-link expiry`, `fix: dedup ignores trashed files`, `docs: ch4 RQ1 results`, `test: upload pipeline`.
- Push at least daily. Tag milestones: `v0.1-auth`, `v0.2-upload`, `v1.0-submission`.
- Never commit `.env` or credentials. Keep `.env.example` current.
- Before each supervisor meeting, ensure `main` builds from a clean clone.

## Appendix B — Definition of Done (universal)

A task is Done only when: it works on the happy path **and** error path · it's committed and pushed · it has at least one test or manual test-case row · it has a screenshot/log in `/evidence` · the relevant chapter has a sentence about it · the tracker row is ticked.

## Appendix C — Evidence capture checklist (do at each feature completion)

- [ ] Screenshot with **seeded/real data** (not empty states), dated filename `feature_YYYYMMDD.png`
- [ ] For flows: a short screen-recording
- [ ] Test result/log saved
- [ ] One-line note: what it does + which FR/RQ it satisfies

## Appendix D — Decision log (keep this running)

| Date | Decision | Why | Affected chapter/feature |
|---|---|---|---|
| | Removed Google OAuth | Simplify scope | Ch3 scope; auth |

---

## How to start on Monday (your first three moves)

1. **Get the stack running** (`docker-compose up --build` + seed) and log in. If it doesn't boot, that's your Week-1 priority #1.
2. **Fill the Feature Tracker and Chapter Tracker** from the promises in Chapters 1–3.
3. **Book your Week-2 supervisor meeting** and prepare the MoSCoW scope freeze for sign-off (Gate G1).

Then follow the Weekly Timeline (Section 9), live in the Daily Workflow (Section 10), and update the Trackers (Section 11) every evening. Consult the phase detail (Section 3) and the feature specs (Section 5.3) when you start each new piece.

**Deliverable summary — what you will hold at the end:** a deployed CloudVault web app (auth, upload→categorise→dedup→store, content search, sharing, dashboard, + evaluated ML), a complete five-chapter dissertation with code-accurate figures and RQ1–RQ4 results, a tagged repository with clean history, an evidence archive, and a rehearsed defence with slides and a backup video.



