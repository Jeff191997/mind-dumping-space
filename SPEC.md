# Mind Dumping Space

## 1. Overview

Mind Dumping Space is a personal blog platform where the owners publish useful posts, share ideas, and vent or jot down random thoughts. Visitors can browse published posts by category and open individual posts to read them or watch embedded videos. They can leave anonymous comments under a name they choose.

## 2. Roles

- **Visitor.** Browse published posts, filter by category and tag, open a post by slug, watch its embedded video, and comment anonymously without logging in.
- **Admin.** Three seeded accounts share the same permissions. Admins log in directly at `/admin`, which has no public link or signup page. Any admin can create, edit, or delete any post, switch it between draft and published, and delete comments. The server sets the author at creation from the verified token and ignores client-supplied authorship.

## 3. Demo categories

Each post has one fixed category from an easy-to-change list: Useful, Ideas, Vent, or Life.

## 4. Data models

MongoDB with Mongoose.

| Model   | Fields                                                                                                                                                                                                  |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Admin   | `username`, `passwordHash`                                                                                                                                                                              |
| Post    | `title`, `slug`, `content`, `category`, `tags`, `coverImageUrl` (optional), `videoUrl` (optional), `status` (`draft` or `published`), `author` (Admin reference), `createdAt`, `updatedAt` (timestamps) |
| Comment | `post` (Post reference), `name`, `message`, `createdAt`                                                                                                                                                 |

- Generate the slug from the title on creation. Resolve collisions with `-2`, `-3`, and so on. The slug stays fixed.
- Store tags as lowercase, trimmed strings. Allow up to five per post and 30 characters per tag.
- Store content as Markdown. Render it safely on the client with raw HTML disabled. Validate YouTube-only video URLs on the server and embed them via `youtube-nocookie.com`.
- Comments exist only on published posts. Deleting a post also deletes its comments.

## 5. API routes

Public post and comment reads are limited to published posts. An absent or unpublished post returns `404` on public detail and comment routes. Invalid input returns `400`, missing or invalid admin credentials return `401`, and exceeded rate limits return `429`.

Both post lists return summaries limited to `title`, `slug`, `category`, `tags`, `coverImageUrl`, `status`, and `createdAt`. Admin summaries also include `id`.

| Method and route                 | Access     | Purpose                                                                                 | Expected status codes      |
| -------------------------------- | ---------- | --------------------------------------------------------------------------------------- | -------------------------- |
| `GET /api/posts`                 | Public     | List up to 30 published posts, newest first, with optional `category` and `tag` filters | `200`, `400`               |
| `GET /api/tags?category=…`       | Public     | List tags used by published posts in the specified category                             | `200`, `400`               |
| `GET /api/posts/:slug`           | Public     | Read a published post                                                                   | `200`, `404`               |
| `GET /api/posts/:slug/comments`  | Public     | List comments on a published post, each with its `id`                                   | `200`, `404`               |
| `POST /api/posts/:slug/comments` | Public     | Add an anonymous comment to a published post                                            | `201`, `400`, `404`, `429` |
| `POST /api/admin/login`          | Public     | Verify credentials and set the admin cookie                                             | `200`, `400`, `401`, `429` |
| `GET /api/admin/me`              | Admin only | Check the current admin session                                                         | `200`, `401`               |
| `POST /api/admin/logout`         | Admin only | Clear the admin cookie                                                                  | `204`, `401`               |
| `GET /api/admin/posts`           | Admin only | List all posts, including drafts                                                        | `200`, `401`               |
| `GET /api/admin/posts/:id`       | Admin only | Return the full post, including drafts                                                  | `200`, `400`, `401`, `404` |
| `POST /api/admin/posts`          | Admin only | Create a post                                                                           | `201`, `400`, `401`        |
| `PATCH /api/admin/posts/:id`     | Admin only | Edit a post or change its status                                                        | `200`, `400`, `401`, `404` |
| `DELETE /api/admin/posts/:id`    | Admin only | Delete a post and its comments                                                          | `204`, `400`, `401`, `404` |
| `DELETE /api/admin/comments/:id` | Admin only | Delete a comment                                                                        | `204`, `400`, `401`, `404` |

`PATCH /api/admin/posts/:id` accepts only `title`, `content`, `category`, `tags`, `coverImageUrl`, `videoUrl`, and `status`. Author, slug, and timestamps are server-managed.

## 6. Pages

| Page                          | What it does                                                                                                             |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Home `/`                      | Shows published posts across all categories, newest first, with links to each section.                                   |
| Section `/category/:category` | Shows published posts in the selected category, newest first. Tag chips filter via `?tag=`.                              |
| Post `/posts/:slug`           | Shows the post, its embedded video when present, and a comment list and form. Signed-in admins can delete comments.      |
| Admin `/admin`                | Shows the login form to signed-out users. Signed-in admins can list, create, edit, delete, publish, and unpublish posts. |

## 7. Comment spam protection

- Check a hidden honeypot field on the server and limit submissions to five per ten minutes per IP.
- Names are optional and limited to 50 characters. Generate a name such as “Anonymous Fox” for a blank name. Reject “admin” and “owner” case-insensitively.
- Require messages of 1–1,000 characters. Escape names and messages on output. Show “Be kind. Comments may be removed.” next to the comment box.

## 8. Auth flow

A script seeds three admin accounts. Login checks the password against its stored hash and allows five attempts per 15 minutes per IP. On success, set an eight-hour JWT in an `HttpOnly`, `SameSite=Strict` cookie with `Secure` in production. Verify the token server-side on every admin-only route. Logout clears the cookie. Admin login and anonymous comment creation are the only public write routes.

## 9. Out of scope for v1

Ratings, search, pagination, newsletter, image upload, and visitor-submitted posts.

## 10. Build order

| Slice                | Done when                                                                                                                                                                       |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Setup             | The JavaScript React/Vite client and Node/Express server start locally from separate `client/` and `server/` folders.                                                           |
| 2. Models            | A local MongoDB test saves an admin, an authored published post, and a comment linked to the post.                                                                              |
| 3. Public API        | A combined category and tag query returns at most 30 matching published summaries newest first, the category tags endpoint excludes draft tags, and a draft slug returns `404`. |
| 4. Public pages      | A visitor opens a section from Home, filters that category with a tag chip via `?tag=`, and opens a matching post to play its video.                                            |
| 5. Comments          | A visitor submits a named comment without logging in and sees it rendered as text, while spam and over-limit submissions are rejected.                                          |
| 6. Admin auth        | A seeded admin signs in and receives an `HttpOnly` JWT cookie, and an unauthenticated request to an admin write route returns `401`.                                            |
| 7. Admin dashboard   | One admin creates a draft and another edits, publishes, unpublishes, and deletes it, and an admin can remove a comment.                                                         |
| 8. Polish and deploy | The deployed app passes a smoke test for browsing, video playback, anonymous commenting, and admin publishing.                                                                  |
