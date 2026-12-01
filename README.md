# Mind Dumping Space

Mind Dumping Space is a personal publishing app with public posts and anonymous discussion. Readers can browse by category or tag, and admins can draft, preview, publish, and moderate content from a private dashboard.

**Live demo** — Coming soon

**Screenshots** — Add Home, a post, and the admin dashboard here.

## Features

- A responsive post feed, category pages with shareable tag filters, and permanent post links.
- Markdown articles with optional cover images and privacy-enhanced YouTube embeds.
- Anonymous comments and admin moderation.
- A dashboard to edit drafts, preview Markdown, and publish or unpublish posts.

## Tech stack

JavaScript, React, React Router, Tailwind CSS, and Vite on the frontend. Node.js, Express, MongoDB, and Mongoose on the backend. Express serves the built app and API from one origin in production.

## Security highlights

- An HS256 JWT in an eight-hour HttpOnly, SameSite=Strict cookie, with Secure enabled in production. Admin requests verify the token and look up the account.
- Bcrypt password hashes with cost 12, generic login failures, and rate limits by IP for login and comments.
- A honeypot for anonymous comments, validation and field whitelisting on writes, and plain-text comment rendering.
- Markdown rendering with raw HTML disabled. Helmet restricts iframe sources to YouTube's privacy-enhanced origin and allows HTTPS cover images.

## Run locally

Use Node.js 22.12 or newer, npm, and a running MongoDB instance. Create `server/.env` from [the example](server/.env.example), configure MongoDB, and set a random JWT secret of at least 32 characters. Fill in the admin credential pairs to seed accounts. Use passwords of at least 12 characters and at most 72 UTF-8 bytes.

From the repository root:

```sh
npm ci --prefix server
npm ci --prefix client
npm --prefix server run seed:demo
npm --prefix server run seed:admins
```

Demo content and admin seeding are optional for starting the app. Run the two dev servers in separate terminals:

```sh
npm --prefix server run dev
npm --prefix client run dev
```

Visit [http://localhost:5173](http://localhost:5173) for the blog or [http://localhost:5173/admin](http://localhost:5173/admin) to sign in. The default Vite proxy targets the API on port 3001.

### Environment variables

- `NODE_ENV`, `PORT`, `MONGODB_URI`, `JWT_SECRET`
- `ADMIN_1_USERNAME`, `ADMIN_1_PASSWORD`
- `ADMIN_2_USERNAME`, `ADMIN_2_PASSWORD`
- `ADMIN_3_USERNAME`, `ADMIN_3_PASSWORD`
- `LOCAL_PROD_TEST`

### Production smoke test

With your local MongoDB configuration in place, run from the repository root:

```sh
NODE_ENV=production npm run build
NODE_ENV=production LOCAL_PROD_TEST=true PORT=3002 npm start
```

`LOCAL_PROD_TEST=true` omits the CSP `upgrade-insecure-requests` directive so the browser can fetch JavaScript and CSS over local HTTP. Use this flag for local production testing only. Leave it unset on Render so production keeps upgrading insecure requests.

Open [http://localhost:3002](http://localhost:3002), then reload [a category](http://localhost:3002/category/Vent) and [the admin page](http://localhost:3002/admin) directly. To check covers and video, open a published post with an HTTPS cover image and a YouTube URL. With demo data, `/posts/demo-animation-notes` provides a video example.

```sh
curl -i http://localhost:3002/api/health
curl -i http://localhost:3002/api/does-not-exist
```

Expect HTTP 200 and `{"status":"ok"}` from health after the app connects to MongoDB at startup. The unknown API route returns a JSON 404. The health endpoint checks that the HTTP process is answering.

## Deploy to Render

1. Create a **Node Web Service** from the repository and leave the root directory at the repository root.
2. Set the build command to `npm run build`, the start command to `npm start`, and the health check path to `/api/health`.
3. Set `NODE_ENV` to production and provide `MONGODB_URI` and `JWT_SECRET` in Render's environment settings. The service listens on Render's `PORT` on all interfaces. Use the HTTPS service URL.
4. Seed admins once from a trusted environment with access to the deployment database. Set the admin credential variables there and run `npm --prefix server run seed:admins`. The same command skips existing accounts. Use `-- --update-passwords` for an intentional password rotation.

Production Express trusts one proxy hop so the login and comment limiters can use the client address forwarded by Render. Keep the service behind that proxy, with no public path around it, and verify the proxy supplies the nearest forwarded client IP. The limiter counts are per process. [Render web services](https://render.com/docs/web-services) · [Express proxy settings](https://expressjs.com/en/guide/behind-proxies/)

Demo seed and reset commands are blocked in production unless you explicitly add `-- --force`. Use that flag only for an intentional demo deployment or reset.
