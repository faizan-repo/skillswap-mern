# SkillSwap – Student Skill Exchange Platform

**Course:** CAP646 – Full Stack Web Development (CA-3 Project)  
**Stack:** MongoDB Atlas, Express.js, React (Vite), Node.js, Bootstrap 5, Native Fetch API  
**Live Frontend (Vercel):** https://skillswap-app-sigma.vercel.app  
**Live Backend API (Render):** https://skillswap-backend-hc9z.onrender.com  
**GitHub Repository:** https://github.com/faizan-repo/skillswap-mern

SkillSwap is a peer-to-peer student skill exchange platform where students can register, log in, publish skills they can teach, explore skills offered by other students, and send/manage learning requests.

---

## Project Folder Structure

```text
SwapSkill/
├── client/
│   ├── .env
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── src/
│       ├── components/
│       │   ├── ErrorMessage.jsx
│       │   ├── Footer.jsx
│       │   ├── FormInput.jsx
│       │   ├── LoadingSpinner.jsx
│       │   ├── Navbar.jsx
│       │   ├── ProtectedRoute.jsx
│       │   ├── RequestCard.jsx
│       │   ├── SkillCard.jsx
│       │   ├── SkillForm.jsx
│       │   └── SuccessMessage.jsx
│       ├── context/
│       │   ├── AuthContext.jsx
│       │   └── useAuth.js
│       ├── pages/
│       │   ├── AddSkill.jsx
│       │   ├── BrowseSkills.jsx
│       │   ├── Dashboard.jsx
│       │   ├── EditSkill.jsx
│       │   ├── Home.jsx
│       │   ├── Login.jsx
│       │   ├── MyRequests.jsx
│       │   ├── MySkills.jsx
│       │   ├── NotFound.jsx
│       │   ├── Register.jsx
│       │   └── SkillDetails.jsx
│       ├── services/
│       │   ├── api.js
│       │   └── constants.js
│       ├── App.jsx
│       ├── index.css
│       └── main.jsx
└── server/
    ├── .env
    ├── .env.example
    ├── config/
    │   └── db.js
    ├── controllers/
    │   ├── authController.js
    │   ├── requestController.js
    │   └── skillController.js
    ├── middleware/
    │   ├── authMiddleware.js
    │   └── errorMiddleware.js
    ├── models/
    │   ├── Request.js
    │   ├── Skill.js
    │   └── User.js
    ├── routes/
    │   ├── authRoutes.js
    │   ├── requestRoutes.js
    │   └── skillRoutes.js
    ├── package.json
    └── server.js
```

---

## Setup Instructions

### 1. Configure Environment Variables

**Backend (`server/.env`)** — copy from `server/.env.example` and fill in your real values locally:
```env
PORT=5000
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_long_random_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

**Frontend (`client/.env`)** — copy from `client/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api
```

> Never store MongoDB credentials or `JWT_SECRET` in `client/.env`.

### 2. Install Dependencies

```bash
cd server && npm install
cd ../client && npm install
```

### 3. Run Locally

Open two terminals:

**Terminal 1 (Backend):**
```bash
cd server
npm run dev
```

**Terminal 2 (Frontend):**
```bash
cd client
npm run dev
```

Visit `http://localhost:5173` in your browser.

### 4. Run with Docker (Containerized MERN)

Ensure `server/.env` is configured and Docker Desktop is running, then from the project root:

```bash
docker compose up --build
```

* Frontend (Nginx container): `http://localhost:5173`
* Backend API (Node container): `http://localhost:5000`

Stop containers with:
```bash
docker compose down
```

---

## REST API Endpoints

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register a student account (hashes password with `bcryptjs`, issues Access + Refresh JWTs, rate-limited)
- `POST /api/auth/login` — Authenticate student credentials and issue Access + Refresh JWTs (rate-limited)
- `POST /api/auth/refresh` — Rotate refresh token and issue a fresh short-lived access token (rate-limited)
- `POST /api/auth/logout` — Revoke refresh token in DB and clear HTTP-only authentication cookies
- `GET /api/auth/me` — Get current logged-in student (`Protected`)

### Skills (`/api/skills`)
- `GET /api/skills` — List skills with optional `?search=` and `?category=` filters
- `GET /api/skills/mine` — List skills owned by current user (`Protected`)
- `GET /api/skills/:id` — Get skill details by ID
- `POST /api/skills` — Publish a new skill (`Protected`)
- `PUT /api/skills/:id` — Update an owned skill (`Protected`, Owner only)
- `DELETE /api/skills/:id` — Delete an owned skill and related requests (`Protected`, Owner only)

### Learning Requests (`/api/requests`)
- `POST /api/requests` — Send a learning request (`Protected`, blocks self-requests & duplicate pending requests)
- `GET /api/requests/incoming` — List incoming requests (`Protected`)
- `GET /api/requests/outgoing` — List outgoing requests (`Protected`)
- `PATCH /api/requests/:id/status` — Accept or reject an incoming request (`Protected`, Receiver only)

---

## Security & Authentication Strategy

- Passwords are salted and hashed in `server/models/User.js` using `bcryptjs` (`genSalt(10)`).
- Password hashes are excluded from queries by default (`select: false`).
- On login/registration, the backend sets an `HttpOnly` cookie (`skillswap_token`) with `SameSite=Lax` (and `Secure` + `SameSite=None` in production) and also returns the signed JWT.
- `client/src/services/api.js` sends `credentials: 'include'` on every `fetch()` call and attaches `Authorization: Bearer <token>` if stored locally.
  - **Trade-off for Viva:** Storing JWT in `localStorage` is convenient for local development and REST testing, but vulnerable to XSS; `HttpOnly` cookies protect tokens from JavaScript access (`document.cookie`) and should be relied upon exclusively in production alongside HTTPS and CSRF protections.

---

## CAP646 Academic Requirement Checklist (15/15)

| # | Requirement | Where Implemented |
|---|---|---|
| 1 | Multiple Components | `client/src/components/` (`Navbar`, `Footer`, `SkillCard`, `RequestCard`, `SkillForm`, `FormInput`, `LoadingSpinner`, `ErrorMessage`, `SuccessMessage`, `ProtectedRoute`) |
| 2 | Responsive Web Design | Bootstrap 5 grid (`row`, `col-*`), responsive navbar (`navbar-expand-lg`), flex utilities across all pages |
| 3 | Bootstrap 5 | Imported in `client/src/main.jsx` (`bootstrap.min.css` & `bootstrap.bundle.min.js`) |
| 4 | Fetch API | Native `fetch()` wrapper in `client/src/services/api.js` (no Axios used) |
| 5 | Error Handling | Centralized Express `errorMiddleware.js`, `api.js` HTTP/network error parsing, and `ErrorMessage.jsx` |
| 6 | Props and State | Props passed to `SkillCard`, `RequestCard`, `FormInput`, `SkillForm`; `useState` across forms, filters, and modals |
| 7 | Conditional Rendering | Auth-aware `Navbar`, `Home`, `SkillDetails` self-request guard, loading/empty/error states |
| 8 | React Router & Protected Routes | `BrowserRouter` + `Routes` in `client/src/App.jsx` and `ProtectedRoute.jsx` |
| 9 | Forms and Form Validation | Client validation in `Register.jsx`, `Login.jsx`, `SkillForm.jsx`, `SkillDetails.jsx` + server validation in controllers & Mongoose schemas |
| 10 | Hooks / Context API | `useState`, `useEffect`, `useCallback`, `useContext` in `AuthContext.jsx` & `useAuth.js` |
| 11 | REST API | Express routes & controllers under `server/routes/` and `server/controllers/` |
| 12 | Environment Variables | `server/.env` (`PORT`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`) and `client/.env` (`VITE_API_URL`) |
| 13 | MongoDB | Document data model for users, skills, and learning requests |
| 14 | MongoDB Atlas | Cloud connection via `MONGODB_URI` in `server/config/db.js` |
| 15 | Mongoose Schemas | `User.js`, `Skill.js`, and `Request.js` in `server/models/` with validation, enums, refs, and timestamps |
