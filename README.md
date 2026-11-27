# Mind Dumping Space

Use Node.js 22.12 or newer and npm. Run these commands from the repository root in separate terminals.

**Server**

Start MongoDB and set `MONGODB_URI` in `server/.env` before running the server.

```sh
cd server
npm ci
test -f .env || cp .env.example .env
# Set MONGODB_URI in .env if you use a different MongoDB instance.
npm run dev
```

**Client**

```sh
cd client
npm ci
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) and look for **API status `ok`**.
React requests `/api/health` from Vite, which forwards it to Express at `127.0.0.1:3001`.
To check the same response through the proxy, run `curl http://localhost:5173/api/health` and expect `{"status":"ok"}`.

Keep `PORT=3001` for the default proxy. If you change it, update the target in `client/vite.config.js` and restart the dev servers.

## Model smoke test

With MongoDB running and `server/.env` pointing to a development database, run `npm run test:models` from `server/`. It saves and reads back an admin, a published post, and a comment, then cleans up those test documents.

## Public API and demo data

With MongoDB running, run `npm run seed:demo` from `server/`, then start the API with `npm run dev`. Re-running the seed reuses existing demo documents. Run `npm run seed:demo -- --reset` to remove the marked demo documents. Run the seed again to restore them.

```sh
curl 'http://127.0.0.1:3001/api/posts?category=Useful&tag=reset'
curl 'http://127.0.0.1:3001/api/tags?category=Useful'
curl 'http://127.0.0.1:3001/api/posts/demo-one-minute-reset'
curl 'http://127.0.0.1:3001/api/posts/demo-one-minute-reset/comments'
```

The commands return one matching summary, the distinct Useful tags, the full published post, and its comments in oldest-first order. Try `/api/posts/demo-sunday-draft` for a JSON `404`, or `/api/tags` for a JSON `400`.
