# Mind Dumping Space

A blog platform for publishing Markdown posts and hosting anonymous discussion.

## Live demo

[Open Mind Dumping Space](https://mind-dumping-space.onrender.com/). Hosted on a free tier, so the first load after idle time can take up to a minute.

## Screenshots

| Home                        | Post                        | Admin Login                   | Admin Dashboard               |
| --------------------------- | --------------------------- | ----------------------------- | ----------------------------- |
| `docs/screenshots/home.png` | `docs/screenshots/post.png` | `docs/screenshots/admin1.png` | `docs/screenshots/admin2.png` |

## Background

I rebuilt my first-year project, a lifestyle blog site, as a general blog platform.

## Features

- **Visitors** can browse and filter published posts, read Markdown articles with optional covers and YouTube embeds, and leave anonymous comments.
- **Admins** can create and edit posts, preview Markdown, publish or unpublish drafts, and delete posts or comments.

## Tech stack

React with Vite, React Router, and Tailwind CSS. Node.js and Express with MongoDB and Mongoose. Hosted on Render with MongoDB Atlas.

## Architecture

The React client calls the Express API, which validates requests and reads or writes data through Mongoose models. In production, Express serves the built client and API from one origin.

```text
client/                 React app
server/
├── src/
│   ├── routes/         API endpoints
│   ├── controllers/    Request handling
│   ├── middleware/     Admin authorization
│   ├── models/         MongoDB schemas
│   └── config/         Environment and database setup
└── scripts/            Seed commands and model smoke test
```

## Security highlights

- Bcrypt password hashing and an eight-hour JWT in an HttpOnly, SameSite=Strict cookie with Secure enabled in production. Every protected admin route confirms the account server-side.
- Login and comment rate limits, a comment honeypot, allowlisted request fields, and input validation. MongoDB filters are built from validated values to prevent user input from supplying query operators.
- Markdown rendering with raw HTML disabled, plain-text comments, strict YouTube URL validation, and Helmet security headers.

## Run locally

Use Node.js 22.12+, npm, and a running MongoDB instance. Configure `server/.env` for your database and use a JWT secret of at least 32 characters. [Environment template](server/.env.example)

- **App** — `NODE_ENV`, `PORT`, `MONGODB_URI`, `JWT_SECRET`, `LOCAL_PROD_TEST`
- **Admin seed** — `ADMIN_1_USERNAME`, `ADMIN_1_PASSWORD`, `ADMIN_2_USERNAME`, `ADMIN_2_PASSWORD`, `ADMIN_3_USERNAME`, `ADMIN_3_PASSWORD`

From the repository root:

```sh
npm ci --prefix client
npm ci --prefix server
npm --prefix server run seed:admins  # Optional, for dashboard access
npm --prefix server run dev         # Terminal 1
npm --prefix client run dev         # Terminal 2
```

Open `http://localhost:5173`. The dashboard is at `/admin`.

For a local production-style test, build and serve the app from the repository root:

```sh
NODE_ENV=production npm run build
NODE_ENV=production LOCAL_PROD_TEST=true PORT=3002 npm start
```

Open `http://localhost:3002` and check `/api/health`. Set `LOCAL_PROD_TEST` only for local HTTP testing. Never set it on Render or in any deployed environment.

## Deployment

Use one Render Node Web Service from the repository root. Set the build command to `npm run build`, the start command to `npm start`, and the health check to `/api/health`. Configure `NODE_ENV`, `MONGODB_URI`, and `JWT_SECRET` in Render. [Render setup guide](https://render.com/docs/deploy-node-express-app)

## Known limitations and future work

- One category and one tag filter at a time. Tags are free text, so spelling variants count separately.
- Public lists show the latest 30 matching posts. Search and pagination are pending.
- Videos are YouTube-only. Covers use external HTTPS URLs.
- Anonymous comments have no editing or approval queue. Admin accounts are seeded from environment variables, with no signup or password reset.
- Rate limits are stored in server memory. The model smoke test is the only automated test in the repository. Free-tier hosting can cause cold starts.

**Next steps** — Add API integration tests, search and pagination, and a shared rate-limit store.
