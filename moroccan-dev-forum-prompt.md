# Build Prompt: "DevCasbah" — A Forum for Moroccan Developers (PERN Stack)

Copy everything below into your AI coding assistant (Claude Code, Cursor, etc.) as the project brief.

---

## 1. Project Overview

Build **"DevCasbah"** — a simple, fast, and visually striking forum/community website for Moroccan developers to post questions, share projects, discuss tech news, and network. Think "Moroccan dev version of a lightweight Reddit/DEV.to."

Keep the feature set lean (MVP), but make the UI feel alive, polished, and culturally rooted rather than generic.

---

## 2. Tech Stack (PERN + the popular tools from the roadmap)

**Frontend**
- React (Vite) + React Router
- Tailwind CSS (CSS framework for fast, consistent styling)
- Axios or Fetch for API calls
- Context API or Zustand for lightweight state management (auth state, theme)

**Backend**
- Node.js + Express.js (REST API)
- PostgreSQL as the database
- Prisma ORM (instead of raw SQL, matches "ORM/ODM" best practice)
- JWT-based authentication (jsonwebtoken + bcrypt for password hashing)
- express-validator for input validation

**Dev & Deployment**
- Git + GitHub for version control
- Docker (optional containerization for Postgres + API)
- Deploy frontend on Vercel or Netlify; backend + DB on Render / Railway / DigitalOcean
- dotenv for environment variables
- Jest + Supertest for basic API testing (stretch goal)

---

## 3. Visual Identity & Design Direction

**Color palette**
- Primary blue: a rich "Majorelle Blue" (`#3B5BA5` / `#1E3A8A` range) — nod to Jardin Majorelle in Marrakech
- Secondary/background: white and warm off-white (`#FAFAF8`)
- Accent: a muted terracotta or sand gold (`#C9A66B`) used sparingly for highlights/badges

**Moroccan architectural motifs (used subtly, not kitschy)**
- Zellige-inspired geometric tile patterns as:
  - Section dividers (thin repeating SVG pattern strips)
  - A subtle background texture behind the hero section (low-opacity, blue-on-white geometric pattern)
- Arched shapes (echoing Moroccan doorways/mihrab arches) used for:
  - Card corners or the hero image container
  - Avatar frames or the login modal shape
- A horseshoe-arch motif as a recurring UI frame in the navbar logo or hero section
- Typography: clean modern sans-serif for body text (e.g., Inter), paired with a slightly more decorative display font for headings — nothing overly ornamental

**Feel**
- Lots of whitespace, soft shadows, rounded-but-structured cards (not overly bubbly)
- Smooth micro-interactions: hover lifts on post cards, animated tag pills, a subtle fade-in on scroll
- Fully responsive (mobile-first)
- Light/dark mode optional stretch goal, defaulting to light (blue & white) theme

---

## 4. Core Features (MVP)

### Authentication
- Sign up / Login / Logout (JWT stored in httpOnly cookie or localStorage)
- Password hashing with bcrypt
- Basic profile: username, avatar, bio, GitHub/LinkedIn links

### Forum Core
- Categories (e.g., "Frontend," "Backend," "Career/Jobs in Morocco," "Show Your Project," "General")
- Create / edit / delete posts (title, body — markdown supported, category, tags)
- Comment on posts (threaded or flat, your choice — flat is simpler for MVP)
- Upvote/like system on posts and comments
- Search posts by keyword/tag
- Sort by: Newest, Most Upvoted, Most Commented

### Pages
- Landing/Home page with hero section (Moroccan pattern background + CTA to join)
- Forum feed (list of posts, filterable by category)
- Single post page with comments
- User profile page (their posts, bio)
- Create post page
- Login/Signup pages

---

## 5. Database Schema (Prisma models to scaffold)

```
User:      id, username, email, passwordHash, avatarUrl, bio, githubUrl, createdAt
Post:      id, title, body, authorId, categoryId, createdAt, updatedAt
Category:  id, name, slug
Comment:   id, body, postId, authorId, createdAt
Like:      id, userId, postId (or commentId), createdAt
Tag:       id, name
PostTag:   postId, tagId  (many-to-many join table)
```

---

## 6. API Endpoints (REST)

```
POST   /api/auth/signup
POST   /api/auth/login
GET    /api/auth/me

GET    /api/posts              (list, with ?category= & ?search= & ?sort=)
GET    /api/posts/:id
POST   /api/posts              (auth required)
PUT    /api/posts/:id          (auth + owner required)
DELETE /api/posts/:id          (auth + owner required)
POST   /api/posts/:id/like

GET    /api/posts/:id/comments
POST   /api/posts/:id/comments (auth required)

GET    /api/categories
GET    /api/users/:id
```

---

## 7. Folder Structure (suggested)

```
devcasbah/
├── client/              # React + Vite + Tailwind
│   ├── src/
│   │   ├── components/  # Navbar, PostCard, ZelligeDivider, ArchFrame, etc.
│   │   ├── pages/
│   │   ├── context/
│   │   ├── api/
│   │   └── App.jsx
├── server/              # Express + Prisma
│   ├── prisma/schema.prisma
│   ├── src/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── middleware/  # auth, error handling
│   │   └── index.js
└── README.md
```

---

## 8. Build Instructions for the Assistant

1. Scaffold the client with Vite + React, install Tailwind, and set up the blue/white theme as Tailwind config colors (`majorelle`, `terracotta`, `sand`).
2. Scaffold the server with Express + Prisma, connect to PostgreSQL, and create the schema above with a migration.
3. Build auth (signup/login/JWT middleware) first.
4. Build the Post + Comment + Like CRUD API.
5. Build the React pages/components, starting with Navbar, Hero (with zellige pattern background), PostCard, and the Feed page.
6. Wire the frontend to the API.
7. Add the Moroccan visual motifs as reusable components (`<ZelligeDivider />`, `<ArchFrame />`) so they're easy to reuse across pages.
8. Keep everything responsive and test on mobile width.
9. Add a simple seed script with a handful of sample posts/categories so the forum doesn't look empty on first run.

---

## 9. Stretch Goals (only after MVP works)
- Next.js migration for SSR/SEO (per the "Advanced Frontend" phase)
- Docker Compose for one-command local setup
- CI/CD pipeline (GitHub Actions) to deploy on push
- Dark mode toggle
- Notifications when someone comments on your post
