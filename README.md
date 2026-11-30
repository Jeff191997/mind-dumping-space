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

Open [http://localhost:5173](http://localhost:5173) to browse posts.
Vite forwards the client’s `/api` requests to Express at `127.0.0.1:3001`.
To check the proxy, run `curl http://localhost:5173/api/health` and expect `{"status":"ok"}`.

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

## Public pages

With demo data loaded and both dev servers running:

- Home `/` lists published posts newest first and links to all four sections.
- Section `/category/useful` lets you select **reset**, reload to confirm the filter persists, and clear it by selecting **reset** again or choosing **All**.
- Post `/posts/demo-animation-notes` has an embedded video. Post `/posts/demo-one-minute-reset` has existing comments.
- Try `/category/unknown` and `/posts/demo-sunday-draft` to check the two not-found pages.

## Anonymous comments

With both dev servers running and demo data loaded, open [the demo post](http://localhost:5173/posts/demo-one-minute-reset). Submit a multiline comment with the name blank to see a generated name. The comment appears in the list immediately, and refreshing confirms it was saved. Try a reserved name such as `admin` to check the validation message.

To test the API directly, run this request six times within ten minutes from a fresh local server. The first five return `201` and the sixth returns JSON `429`. Each successful request creates a comment in your development database.

```sh
curl -i 'http://127.0.0.1:3001/api/posts/demo-one-minute-reset/comments' \
  -H 'Content-Type: application/json' \
  --data '{"message":"Local comment test","website":""}'
```

The limiter counts every POST attempt before parsing or validation and stores counts in memory per server process. Express currently uses the direct connection IP. Behind a reverse proxy, configure [Express trust proxy](https://expressjs.com/en/guide/behind-proxies/) to match the known proxy addresses or hops. Ensure the trusted edge replaces incoming forwarding headers before using the forwarded IP for limits.
