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
