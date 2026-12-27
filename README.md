# DevCasbah — Forum for Moroccan Developers

A simple, fast and visually striking community forum for Moroccan developers to ask questions, share
projects, discuss tech news and network. Built with the **PERN** stack and fully containerized with
**Kiri**, a Docker-compatible container engine.

> **Everything runs inside containers.** No host Node.js, npm or PostgreSQL is required — images,
> dependencies, builds, database migrations, seeding and all services live in Kiri.

---

## Quick start (with Kiri)

```bash
# 1. Build images and start db + API + web (inside Kiri containers)
kiri compose up -d --build

# 2. Check container status (db and server should be healthy; migrate should have exited 0)
kiri compose ps -a

# 3. Open the app
#    → http://localhost:8080
```

That's it. On every `up`, a one-shot **`migrate`** container runs before the API starts:

1. applies pending Prisma migrations (`prisma migrate deploy`),
2. seeds categories plus demo users, posts, tags, comments and likes (idempotent — demo content is
   only inserted when the posts table is empty),
3. exits successfully. The `server` container then starts and serves the API on port `4000`.

### Demo account

| Email | Password |
| --- | --- |
| `yassine@devcasbah.ma` | `password123` |

All seeded users share the same demo password (see `server/prisma/seed.js`). In development builds
the login page also shows a **Fill demo credentials** button; it is hidden in production unless
`VITE_SHOW_DEMO_CREDENTIALS=true` is set at build time. For public deployments set
`SEED_DEMO_DATA=false` so accounts with a known password are never created.

### Useful Kiri commands

```bash
kiri compose ps -a                    # all containers, including the exited migrate one
kiri compose logs -f server           # follow API logs
kiri compose logs migrate             # see migration + seed output
kiri compose logs -f client           # follow nginx logs
kiri compose run --rm migrate         # re-run migrations + seed manually
kiri compose restart server           # restart the API container
kiri compose down                     # stop & remove containers (keeps database volume)
kiri compose down -v                  # stop and wipe the database volume
kiri compose up -d --build            # rebuild after changing source code
kiri compose exec server sh           # shell inside the API container
kiri compose exec db psql -U devcasbah -d devcasbah   # psql in Postgres
```

The app is served at **http://localhost:8080** by default. To change the port, edit `APP_PORT` in
`.env` and run `kiri compose up -d` again.

---

## Architecture

```
Browser ──► client (nginx :80 → host :8080)
              │  serves the built React SPA
              │  proxies /api/* to server:4000 (same origin → httpOnly cookie auth)
              ▼
            migrate (one-shot, exits 0)
              │  prisma migrate deploy → node prisma/seed.js
              ▼
            server (Express :4000, internal only)
              │  REST API · Prisma ORM · JWT auth
              ▼
            db (PostgreSQL 16, internal only) with named volume `pgdata`
```

| Service | Image | Purpose |
| --- | --- | --- |
| `client` | `nginx:1.27-alpine` + built React bundle (`client/Dockerfile`) | Static SPA host and `/api` reverse proxy |
| `server` | `node:24-bookworm-slim` (`server/Dockerfile`, target `runtime`) | Express REST API with production-only deps |
| `migrate` | `node:24-bookworm-slim` (`server/Dockerfile`, target `migrator`) | One-shot Prisma CLI: applies migrations + seeds, then exits 0 |
| `db` | `postgres:16-alpine` | PostgreSQL database with persistent volume |

`server` waits for `migrate` to complete successfully before starting. `npm overrides` in
`server/package.json` pin patched versions of Prisma's transitive dependencies (`effect` 3.22.6+,
`deepmerge-ts` 8.0.3+), and both `client` and `server` ship lockfiles installed deterministically with
`npm ci` inside the build. `npm audit` reports 0 vulnerabilities for both packages.

Authentication uses a JWT stored in an **httpOnly, SameSite=Lax cookie** (`devcasbah_token`; the
cookie lifetime follows `JWT_EXPIRES_IN`). Login/signup responses return only the user object — the
token is never sent in the JSON body. Because the frontend and API share one origin through nginx,
CORS is disabled unless `CORS_ORIGIN` is explicitly set, and no localStorage token handling is
needed. A `Bearer` token is still accepted for API clients.

In production (`NODE_ENV=production`) the API refuses to start if `JWT_SECRET` is missing, shorter
than 32 characters, or a known placeholder. Responses include Helmet security headers, and nginx
adds `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` and a
Content-Security-Policy to the SPA and proxied API responses.

---

## Features

- **Accounts** — signup / login / logout, bcrypt password hashing (passwords capped at 72 bytes),
  JWT session, editable profile (username, HTTPS avatar URL, bio, GitHub & LinkedIn links), failed
  login/signup rate limiting per IP.
- **Forum core** — create, edit and delete posts (Markdown body, category, up to 6 tags), flat
  comments, upvotes on both posts and comments (toggle), owner-only edit/delete.
- **Discovery** — search across titles, bodies, tags and author usernames; filter by category or
  exact tag; global popular tags computed from the database; sort by newest, most upvoted or most
  commented; "load more" pagination on both the forum and profiles.
- **Pages**
  - Landing page with hero, zellige pattern, arch showcase, categories, trending posts and CTA
  - Forum feed with search, category pills, sort tabs, sidebar and active-filter chips
  - Single post page with Markdown rendering, upvote button and conversation
  - Create / edit post pages with Markdown live preview
  - User profile page with arch-framed avatar, bio, links, stats, posts and inline profile editor
  - Login / signup split-panel pages
  - Custom 404
- **Hardening** — parameterised Prisma queries, server-side validation on auth/posts/comments/profile,
  httpOnly SameSite cookie, Markdown rendered as React elements (no `dangerouslySetInnerHTML`), Like
  target CHECK constraint, IP rate limiting on failed auth, patched Prisma transitive dependencies via
  `npm overrides`, and no secrets in the client bundle.
- **Design** — Majorelle blue + warm paper + sand/terracotta accents, Marcellus display + Inter
  body fonts (bundled via `@fontsource`, no runtime Google Fonts), reusable `<ZelligeDivider />`,
  `<ZelligePattern />` and horseshoe `<ArchFrame />` components, hover lifts, scroll reveal
  animations, toast notifications, fully responsive mobile-first layout, reduced-motion support.

---

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | React 18, Vite 6, React Router 7, Tailwind CSS 3, Context API, Fetch, `react-markdown`, `lucide-react` |
| Backend | Node.js 24, Express 4, Prisma 6, PostgreSQL 16, `helmet`, `jsonwebtoken`, `bcrypt` 6, `express-validator`, `express-rate-limit`, `cookie-parser`, `cors`, `morgan`, `dotenv` |
| Quality | ESLint 9 (client & server), Vitest + Testing Library (client), Node test runner + Supertest (server) |
| Runtime | Kiri + Docker Compose, nginx (static + reverse proxy) |

---

## Environment variables

Defined in `.env` (see `.env.example`):

| Variable | Default | Description |
| --- | --- | --- |
| `APP_PORT` | `8080` | Host port mapped to the nginx container |
| `POSTGRES_USER` | `devcasbah` | Database user |
| `POSTGRES_PASSWORD` | `devcasbah_local_secret` | Database password |
| `POSTGRES_DB` | `devcasbah` | Database name |
| `JWT_SECRET` | — (required in production) | **Required** in production; at least 32 chars, placeholders are rejected. Dev falls back to a local secret. |
| `JWT_EXPIRES_IN` | `7d` | JWT lifetime; the auth cookie `maxAge` follows the token expiry |
| `COOKIE_SECURE` | `false` | Set `true` when serving over HTTPS |
| `SEED_DEMO_DATA` | `true` | Seed demo users/posts on first boot (`false` = categories only; use `false` in production) |
| `AUTH_RATE_LIMIT` | `30` | Max failed login/signup attempts per IP per 15 minutes |
| `CORS_ORIGIN` | empty | Comma-separated allowed origins. Empty disables CORS (same-origin nginx proxy needs none) |
| `VITE_SHOW_DEMO_CREDENTIALS` | unset | Client build-time flag to show the demo login helper outside dev |

---

## REST API

All routes are prefixed with `/api` and reachable through `http://localhost:8080/api` (nginx proxy).

### Auth
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/signup` | — | Create account, set session cookie, return `{ user }` |
| `POST` | `/auth/login` | — | Log in, set session cookie, return `{ user }` |
| `POST` | `/auth/logout` | — | Clear session cookie |
| `GET` | `/auth/me` | optional | Current user, or `{ "user": null }` for guests (always 200) |

### Posts, comments & likes
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/posts?category=&search=&tag=&sort=&page=&limit=` | optional | List posts (`sort`: `newest`, `top`, `discussed`) |
| `GET` | `/posts/:id` | optional | Post with comments |
| `POST` | `/posts` | required | Create post (`title`, `body`, `categoryId`, `tags[]`) |
| `PUT` | `/posts/:id` | owner | Update post |
| `DELETE` | `/posts/:id` | owner | Delete post |
| `POST` | `/posts/:id/like` | required | Toggle upvote on post |
| `GET` | `/posts/:id/comments` | optional | List comments |
| `POST` | `/posts/:id/comments` | required | Add comment |
| `DELETE` | `/comments/:id` | owner | Delete comment |
| `POST` | `/comments/:id/like` | required | Toggle upvote on comment |

### Categories & users
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/categories` | — | List categories with post counts |
| `GET` | `/tags/popular?limit=8` | — | Most-used tags across all posts with counts |
| `GET` | `/users/:id?page=&limit=` | optional | Public profile, stats, paginated posts (`pagination` included) |
| `PUT` | `/users/me` | required | Update own profile |
| `GET` | `/health` | — | Health check |

### Quick API check with curl

```bash
# Log in as the demo user and keep the cookie
curl -c /tmp/devcasbah.cookies -H 'Content-Type: application/json' \
  -d '{"email":"yassine@devcasbah.ma","password":"password123"}' \
  http://localhost:8080/api/auth/login

# Fetch your profile
curl -b /tmp/devcasbah.cookies http://localhost:8080/api/auth/me

# Create a post (grab a categoryId from /api/categories first)
curl -b /tmp/devcasbah.cookies -H 'Content-Type: application/json' \
  -d '{"title":"Salam from the API","body":"Hello from curl — testing DevCasbah.","categoryId":"<CATEGORY_ID>","tags":["test"]}' \
  http://localhost:8080/api/posts
```

---

## Project structure

```
.
├── docker-compose.yml          # db + migrate + server + client (Kiri)
├── .env / .env.example         # runtime configuration
├── README.md
├── client/                     # React + Vite + Tailwind
│   ├── Dockerfile              # node build → nginx serve
│   ├── eslint.config.js        # ESLint flat config
│   ├── package-lock.json       # committed lockfile (npm ci)
│   ├── nginx.conf              # SPA fallback + /api reverse proxy
│   ├── security-headers.conf   # shared nginx security headers (incl. CSP)
│   ├── tailwind.config.js      # majorelle / terracotta / sand theme tokens
│   ├── public/favicon.svg
│   └── src/
│       ├── api/client.js       # fetch wrapper + API modules
│       ├── context/            # AuthContext, ToastContext
│       ├── components/         # Navbar, Footer, PostCard, PostForm, ArchFrame,
│       │                       # ZelligeDivider, ZelligePattern, Markdown, etc.
│       ├── pages/              # Home, Feed, PostDetail, CreatePost, EditPost,
│       │                       # Profile, Login, Signup, NotFound
│       ├── utils/              # format helpers, category metadata
│       ├── App.jsx
│       └── main.jsx
└── server/                     # Express + Prisma
    ├── Dockerfile              # base → build / migrator / prod-deps / runtime (non-root)
    ├── eslint.config.js        # ESLint flat config
    ├── migrate.sh              # one-shot: migrate deploy → seed
    ├── package-lock.json       # committed lockfile (npm ci)
    ├── prisma/
    │   ├── schema.prisma       # User, Category, Post, Comment, Like, Tag, PostTag
    │   ├── migrations/         # 0001_init, 0002_like_single_target
    │   └── seed.js             # idempotent demo content
    ├── test/                   # node:test + Supertest suites
    └── src/
        ├── index.js            # server bootstrap (dotenv + listen)
        ├── app.js              # Express app (Helmet, optional CORS, routes)
        ├── config.js           # JWT secret validation
        ├── routes/             # auth, posts, comments, categories, users, tags
        ├── controllers/        # request handlers
        ├── middleware/         # auth (JWT cookie), validation, rate limiting, errors
        ├── utils/serialize.js  # public/private user shapes
        └── lib/                # Prisma client, like toggle helper, httpError helper
```

---

## Database schema

- **User** — `id, username, email, passwordHash, avatarUrl, bio, githubUrl, linkedinUrl, createdAt`
- **Category** — `id, name, slug, description`
- **Post** — `id, title, body, authorId, categoryId, createdAt, updatedAt`
- **Comment** — `id, body, postId, authorId, createdAt`
- **Like** — `id, userId, postId?, commentId?, createdAt` (unique per user/post and per user/comment;
  a CHECK constraint enforces that exactly one of `postId` / `commentId` is set)
- **Tag** — `id, name`; **PostTag** — `postId, tagId` join table

Indexes on posts by category, author and creation date, and on comments by post and author.

---

## Seed data

`server/prisma/seed.js` is safe to re-run: categories are upserted, and demo content is only created
when the posts table is empty. It seeds:

- 5 categories: Frontend, Backend, Career / Jobs in Morocco, Show Your Project, General
- 6 Moroccan developer personas (Casablanca, Rabat, Marrakech, Agadir…)
- 8 Markdown discussions with tags, comments and upvotes

To reset everything:

```bash
kiri compose down -v && kiri compose up -d --build
```

---

## Development notes

The shipped configuration is a production-style build (static bundle behind nginx). To work on the
frontend with hot reload you can either run the Vite dev server inside a Node container on the
Compose network, or rebuild the client container after changes with `kiri compose up -d --build
client`. No host npm install is needed.

Lockfiles were generated inside containers. After editing `package.json`, regenerate the lockfile the
same way (e.g. `kiri run --rm -v "$PWD/server:/app" -w /app node:24-bookworm-slim npm install
--package-lock-only`), then commit it so `npm ci` builds stay reproducible.

Lint and test (with Node available on the host):

```bash
cd client && npm run lint && npm test
cd server && npm run lint && npm test
```

The client tests use Vitest + jsdom and cover formatting helpers, nav active-state logic and Avatar
error recovery. Server tests use `node --test` + Supertest for config validation, serializers, cookie
handling, security headers and unauthenticated route guards; database-backed endpoints still need a
running Postgres to exercise end to end.

For production deployments over HTTPS: set `COOKIE_SECURE=true`, use a long random `JWT_SECRET`
(32+ chars), set `SEED_DEMO_DATA=false`, and leave `CORS_ORIGIN` empty unless serving the API from
a different origin (in that case set it to your public origin).
