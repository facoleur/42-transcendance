# Plan: User Avatars & Server Images

## Current state

|             | DB field                | Upload endpoint | Served from |
| ----------- | ----------------------- | --------------- | ----------- |
| User avatar | `User.avatar String?` ✓ | ✗               | —           |
| Server logo | ✗                       | ✗               | —           |

Known inconsistency: backend returns `avatar`, but `Friend` and `ServerMember` frontend types
use `avatarUrl`. This rename is part of this plan.

Hardcoded placeholder to fix: `user-control-panel.tsx` passes `"https://github.com/shadcn.png"`
as avatar.

---

## Storage

Filesystem volume shared between `backend` and `nginx`. No extra container.

**`srcs/docker-compose.yml`**

```yaml
backend:
  volumes:
    - ./backend/app:/app
    - uploads_data:/uploads # add

nginx:
  volumes:
    - ./nginx/default.conf:/etc/nginx/conf.d/default.conf
    - uploads_data:/uploads # add

volumes:
  pgdata:
  uploads_data: # add
```

**`srcs/nginx/default.conf`** — add one location block:

```nginx
location /uploads/ {
  alias /uploads/;
  add_header Cache-Control "public, max-age=31536000, immutable";
}
```

Files are written to `/uploads/<key>` by the backend and served at `/uploads/<key>` by Nginx.

---

## Step 1 — Database migration

Add `logo` field to `Server` in `srcs/backend/app/prisma/schema.prisma`:

```prisma
model Server {
  id     String  @id @default(cuid())
  name   String  @unique
  logo   String?   // add
  ...
}
```

Run: `prisma migrate dev --name add_server_logo`

---

## Step 2 — Backend dependencies

Install in `srcs/backend/app`:

```
@fastify/multipart
```

`sharp` is optional (resize before saving). Skip for v1.

---

## Step 3 — Upload service

Create `srcs/backend/app/src/services/upload.service.ts`.

Responsibilities:

- `saveFile(dest: string, buffer: Buffer, mimeType: string): Promise<string>`
  - `dest` is a relative key like `avatars/<userId>.webp`
  - writes to `/uploads/<dest>`
  - returns the public path `/uploads/<dest>`
- Allowed MIME types: `image/jpeg`, `image/png`, `image/webp`, `image/gif`
- Max size: 2 MB (throw `HttpError(400)` if exceeded)
- Extension is derived from the MIME type, not from the filename
- New upload for the same entity silently overwrites the previous file (no orphan cleanup needed)

---

## Step 4 — Backend upload endpoints

Register `@fastify/multipart` as a **scoped plugin** on a dedicated prefix so it does not
affect other routes.

### `PUT /api/users/me/avatar`

- Requires auth.
- Reads the `file` part from `multipart/form-data`.
- Calls `uploadService.saveFile(`avatars/${req.user.id}.ext`, buffer, mimeType)`.
- Calls `userService.updateUser({ id: req.user.id, avatar: url })`.
- Returns `{ avatarUrl: url }`.

### `PUT /api/servers/:serverId/logo`

- Requires auth + `admin` server role.
- Reads the `file` part.
- Calls `uploadService.saveFile(`servers/${serverId}.ext`, buffer, mimeType)`.
- Calls `serverService.updateServer({ id: serverId, logo: url })`.
  - `updateServer` does not exist yet — add it to `server.service.ts` and `server.repo.ts`.
- Returns `{ logo: url }`.

---

## Step 5 — Backend naming consistency

Rename `avatar` → `avatarUrl` in every Fastify response schema that includes user data:

- `srcs/backend/app/src/schemas/user.schema.ts` — `getMe`, `getUser`, any schema with a user object
- `srcs/backend/app/src/schemas/server.schema.ts` — member objects
- `srcs/backend/app/src/schemas/friend.schema.ts` (if exists)
- `srcs/backend/app/src/schemas/message.schema.ts` — message author object

Also add `logo` / `logoUrl` to server response schemas where missing.

Fastify silently strips fields not declared in the response schema — missing fields here is the
most common source of "why isn't this showing up" bugs.

---

## Step 6 — Frontend queries

### `srcs/frontend/src/services/queries/users.ts`

Add:

```ts
uploadAvatar(file: File): Promise<{ avatarUrl: string }>
// PUT /api/users/me/avatar  — multipart/form-data, field name "file"
```

### `srcs/frontend/src/services/queries/servers.ts`

Add:

```ts
uploadLogo(serverId: string, file: File): Promise<{ logo: string }>
// PUT /api/servers/:serverId/logo  — multipart/form-data, field name "file"
```

Both use `FormData`. Do **not** set `Content-Type` manually — let the browser set it with
the correct boundary.

---

## Step 7 — Frontend mutation hooks

### `srcs/frontend/src/hooks/users/use-upload-avatar.ts`

- `useMutation` wrapping `userQueries.uploadAvatar`
- `onSuccess`: invalidate `queryKeys.users.me()`

### `srcs/frontend/src/hooks/servers/use-upload-server-logo.ts`

- `useMutation` wrapping `serverQueries.uploadLogo(serverId, file)`
- `onSuccess`: invalidate `queryKeys.servers.joined()` and `queryKeys.servers.detail(serverId)`

---

## Step 8 — Frontend type fixes

### `srcs/frontend/src/types/user.ts`

Rename `avatar: string | null` → `avatarUrl: string | null`

### `srcs/frontend/src/types/server.ts`

`BaseServer.logoUrl` is already typed as `string | undefined` — no change needed, but ensure
the backend schema exposes it.

---

## Step 9 — Component fixes

### `srcs/frontend/src/components/user-control-panel.tsx`

- Remove hardcoded `"https://github.com/shadcn.png"`.
- Pass `user.avatarUrl ?? undefined` to `AvatarStatus`.
- Add a file `<input type="file" accept="image/*" hidden>` triggered by clicking the avatar.
- On file select, call `useUploadAvatar` mutation.

### `srcs/frontend/src/components/server-rail.tsx`

- `AvatarImage src` is already `server.logoUrl` — no logic change needed once the backend
  returns the field.

### Any other component reading `user.avatar`

Search for `user\.avatar` and `\.avatar` across the frontend and update to `avatarUrl`.

---

## Implementation order

1. `docker-compose.yml` + `nginx/default.conf` — volume + static location
2. Prisma migration — `add_server_logo`
3. `upload.service.ts`
4. `PUT /api/users/me/avatar` endpoint
5. `PUT /api/servers/:serverId/logo` endpoint (requires `updateServer` in service + repo)
6. Backend schema rename: `avatar` → `avatarUrl`, add `logo` where missing
7. Frontend type rename (`types/user.ts`)
8. Frontend queries (`uploadAvatar`, `uploadLogo`)
9. Frontend mutation hooks
10. `user-control-panel.tsx` — remove placeholder, add upload trigger
