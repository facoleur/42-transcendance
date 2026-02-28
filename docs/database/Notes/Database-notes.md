# Database-notes
Notes pertaining to the database and its design

## Good practices
Based on [Database Naming Standards - Ovid](https://dev.to/ovid/database-naming-standards-2061)
- avoid ambiguity in column names, e.g. chose `celsius` over `temperature`
- when you have foreign key constraints, name (when possible) the columns on each side of the constraint identically. e.g. 
```SQL
SELECT *
  FROM some_table       s
  JOIN some_other_table o
    ON o.owner = s.person_id;
```
looks sane, but it is wrong. Consulting the table definition, you discover that `some_other_table.owner` has a foreign key constraint against `companies.company_id`. With identical names, the bug becomes immediately obvious without needing to consult the table definition:

```SQL
SELECT *
  FROM some_table       s
  JOIN some_other_table o
    ON o.company_id = s.person_id;
```

## How-to
why are they called migrations ?

They’re called migrations because each file represents a step that “migrates” the database from one schema version to the next.

You start at schema version V0 (empty DB).
Apply migration 001 → schema becomes V1.
Apply 002 → schema becomes V2.
etc.
So the database is being migrated forward through a sequence of transformations (CREATE TABLE, ALTER TABLE, CREATE INDEX, …).

Many tools also support a down migration (rollback) that migrates the schema back one step, but in practice teams often rely more on forward-only migrations plus new fixes.

## Scaling relational databases
From - [What is NoSQL? - AWS](https://aws.amazon.com/nosql/):
> Performance is generally dependent on the disk subsystem. The optimization of queries, indexes, and table structure is often required to achieve peak performance.
n.b.: Redis might enable better performance, but we'll see that later

## UUID implementation

See [Postgres documentation](https://www.postgresql.org/docs/current/datatype-uuid.html)

(From Copilot chat)
### Use Postgres `uuid` (native type)

- **Postgres column type:** `UUID`
- **In TypeScript:** represent UUID values as **strings**.
- **In your ORM:** map to the ORM’s UUID type (most ORMs map Postgres `uuid` ⇄ TS `string`).

### How to generate UUIDs
Prefer generating in the DB (simple, consistent):

- Enable one of these extensions:
  - `pgcrypto` (recommended): `gen_random_uuid()`
  - or `uuid-ossp`: `uuid_generate_v4()`

Example (DB-side default):
````sql
-- enable once per database
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE users (
  user_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT NOT NULL UNIQUE
);
````

### Which UUID version?
- **v4** is fine for most projects.
- If you care about index locality/performance at scale, consider **v7** (time-ordered). Postgres support depends on your tooling; many teams still use v4 for simplicity.

### TypeScript validation (optional)
In TS you can validate with a library like `uuid` (runtime) and/or use a branded type (compile-time), but the DB type is still `uuid`.

---

If you tell me the ORM candidates (e.g., Prisma / Drizzle / TypeORM / MikroORM), I can show the exact model definition for `user_id` with DB-generated UUID defaults.

## Varchar 
### [Postgres documentation](https://www.postgresql.org/docs/current/datatype-character.html)
> SQL defines two primary character types: character varying(n) and character(n), where n is a positive integer. Both of these types can store strings up to n characters (not bytes) in length. An attempt to store a longer string into a column of these types will result in an error
> text is PostgreSQL's native string data type, in that most built-in functions operating on strings are declared to take or return text not character varying. For many purposes, character varying acts as though it were a domain over text.

N.b.: what follows is output from GPT5-mini in Copilot

### length and security limits

Optimizing tool selection...`varchar(n)` length limits are mostly a **data-quality / abuse-control** tool, not a primary “security” control.

**What length limits help with**
- **DoS / resource abuse:** unbounded strings can inflate request bodies, memory usage, and log volume. A DB-level max length (or `CHECK (length(...) <= n)`) adds a last line of defense.
- **Index bloat:** if you index a long text field (e.g., `UNIQUE(username)`), allowing very long values makes the index bigger and slower. Reasonable caps keep indexes predictable.
- **UI/UX consistency:** prevents absurd values that break clients (layout, rendering).

**What length limits do *not* really solve**
- **SQL injection:** length caps don’t prevent injection; parameterized queries and ORM query binding do.
- **Account takeover / password safety:** unrelated. (Passwords should never be stored as `varchar` passwords at all—store a password *hash*.)

**Postgres specifics (important)**
- `VARCHAR(n)` vs `TEXT`: in Postgres they behave the same performance-wise; `VARCHAR(n)` just adds an automatic length check.
- A common pattern is: use `TEXT NOT NULL` + an explicit check:
  - `CHECK (char_length(username) BETWEEN 3 AND 25)`
  This makes rules obvious and easy to change.

**Username recommendations (practical)**
- Put a **hard max** that matches your product needs (often 25–32 is fine) and enforce it in **both**:
  - API validation (fast fail, good error messages)
  - DB constraint (defense-in-depth)
- Decide **case-sensitivity** up front:
  - If usernames should be case-insensitive unique, either use `CITEXT` + `UNIQUE`, or store a normalized copy (e.g., `username_lower`) with a unique index.

**One more “security-ish” consideration**
- If you allow Unicode, normalize consistently (NFC/NFKC) to reduce lookalike/duplicate issues; this is more about impersonation than DB security.

If you tell me your exact username rules (allowed characters + case sensitivity), I can suggest the cleanest Postgres constraint/index setup.

## Id generation
### Snowflake
-  Use [Snowflake](https://blog.x.com/engineering/en_us/a/2010/announcing-snowflake) like [Discord](https://discord.com/blog/how-discord-stores-trillions-of-messages) for ID generation ?<br>
=> too complex (it's a server), but we could take inspiration from their basic approach. From the original README.mkd (see [repo](https://github.com/twitter-archive/snowflake/)):
```md
* id is composed of:
  * time - 41 bits (millisecond precision w/ a custom epoch gives us 69 years)
  * configured machine id - 10 bits - gives us up to 1024 machines
  * sequence number - 12 bits - rolls over every 4096 per machine (with protection to avoid rollover in the same ms)
```
- Can use the id from authentication (see with coffor)
### Password and auth tokens considerations

N.b.: what follows is output from GPT5-mini in Copilot

Store the password as a hash string (TEXT/VARCHAR) and perform hashing on the server side (backend) before inserting into the DB.

Key points (concise)
- Column type: use TEXT (or VARCHAR(512)). Don’t store raw passwords.
- Hash algo: use Argon2id (preferred) or bcrypt if Argon2 unavailable.
- Salt: per-password salt should be used — modern libs generate and embed it into the hash string automatically.
- Pepper: optional site-wide secret kept in env (not in DB) for extra protection.
- Transport: always use TLS; do not rely on client-side hashing for security.
- Verification: use the same library’s verify function; use constant-time comparison (libs do this).
- Cost tuning: choose Argon2 parameters so hashing is ~100–300ms on your server; revisit for production.
- Don’t store password reset tokens in plain; store hashed tokens or expiration metadata.

Suggested edit to your relational model file (adds password_hash):
````markdown
// ...existing code...

### Users
#### Attributes
- PRIMARY KEY: user_id (`UUID`)
- username (`text` not null with length 3 - 25, case insensitive => store lowercased copy)
- password_hash (`text` not null)  # store Argon2id/bcrypt output, not the plaintext password
- ...existing code...
````
Example Node/TypeScript usage (backend hashing & verify):
````javascript
// argon2 example (no filepath)
import argon2 from 'argon2';

export async function hashPassword(password: string): Promise<string> {
  // argon2 defaults are safe; tune options for your environment
  return await argon2.hash(password, { type: argon2.argon2id });
}

export async function verifyPassword(hash: string, password: string): Promise<boolean> {
  return await argon2.verify(hash, password);
}
````

If you need SQL-side hashing for some reason, Postgres pgcrypto supports crypt()/gen_salt() (bcrypt), but app-side Argon2 is recommended.

- Hash lengths / storage
  - bcrypt (modular crypt format): fixed encoded string ~60 chars (e.g. "$2b$12$..."), safe to store in VARCHAR(60) or TEXT.
  - Argon2 (encoded string, libs produce MCF-like "$argon2id$...$salt$b64$hash$b64"): length varies with salt/hash sizes and parameters — typical defaults produce ~90–120 chars. Store as TEXT or VARCHAR(255).
  - PBKDF2 (hex): length = 2 * hash_bytes (SHA‑256 → 32 bytes → 64 hex chars).  
  - scrypt encoded strings vary (~100+ chars).  
  - Recommendation: use TEXT (or VARCHAR(255/512)) for password_hash; TEXT is simplest and future-proof.

- “Don’t rely on client-side hashing”
  - Client-side hashing is not a substitute for server-side hashing because an attacker can submit the client-side hash directly as the credential (hash-as-password). Server must:
    - perform proper hashing with a per-password salt and secure parameters (Argon2id/bcrypt) and optional server-side pepper, and
    - verify using a vetted library.
  - Still use TLS to protect in-transit secrets. Client-side hashing may be used for UX (e.g., pre-hash before send) but never as the only hashing or trust boundary.

- Tokens and Keycloak implications
  - Tokens you’ll encounter: access tokens (JWTs), refresh tokens, session identifiers/cookies, password-reset tokens, email-confirmation tokens, CSRF tokens.
  - If you use Keycloak (external IdP/OAuth2 server):
    - Keycloak issues and stores tokens; your app usually does NOT need to store access tokens in your DB.
    - In your DB you should store a mapping to the Keycloak subject (e.g. users.keycloak_id), local profile data, app-specific roles/permissions if needed, and possibly a table for revocable refresh tokens or sessions if you want to implement logout/revocation locally.
    - If you do store long-lived tokens (refresh, reset tokens) store them hashed (like password reset tokens: generate random token, store its hash, send token to user).
    - If Keycloak handles auth, you do NOT store password_hash locally (Keycloak stores credentials). You may still store profile fields, preferences, and authorization decisions.
  - Short checklist if adopting Keycloak:
    - users table: keycloak_id (unique), local user_id (UUID), profile fields.
    - optional sessions/refresh_tokens table if app-level revocation required (store token identifiers hashed).
    - no password_hash column unless you also support local auth.

If you want, I can give concrete column definitions (Postgres types and example constraints) for Users + optional refresh_token table.


## Avatar storage

N.b.: what follows is output from GPT5-mini in Copilot

Use object storage (S3/GCS/MinIO) + store a stable reference/key + minimal metadata in Postgres. For small-scale/dev you can store files on disk or in Postgres bytea, but object storage + CDN + presigned URLs is the recommended pattern.

Quick rationale
- Scalability and CDN caching: object storage + CDN is best.
- Security: keep uploads out of DB, use signed URLs, validate & sanitize images, strip metadata.
- Flexibility: store multiple variants (thumbs, small, original) and a stable storage key for renames.

Example schema (concise)
````sql
CREATE TABLE users (
  user_id UUID PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  -- avatar reference & metadata
  avatar_key TEXT,                -- storage key / object name (e.g. avatars/{uuid}.jpg)
  avatar_url TEXT,                -- CDN or public URL (optional; can be generated)
  avatar_content_type VARCHAR(100),
  avatar_size_bytes INT,
  avatar_uploaded_at TIMESTAMPTZ
);
````

Dev/local alternative
- store path instead of key: avatar_path TEXT (e.g. /data/avatars/<uuid>.jpg)

Option (not recommended at scale) — store blob in Postgres
````sql
ALTER TABLE users
  ADD COLUMN avatar_data BYTEA,
  ADD COLUMN avatar_content_type VARCHAR(100);
````

Upload / serve pattern (recommended)
- Client requests an upload URL (authenticated).
- Server generates a presigned PUT URL for storage and returns it.
- Client uploads directly to storage.
- On successful upload, client calls API to record avatar_key / metadata in DB.
- Serve avatars via CDN or generate short signed GET URLs for private objects.

Minimal TS example (AWS S3 v3 presign + record)
````javascript
// example (no filepath)
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const s3 = new S3Client({ region: "eu-west-1" });

async function presignAvatarUpload(key, contentType) {
  const cmd = new PutObjectCommand({ Bucket: BUCKET, Key: key, ContentType: contentType });
  return getSignedUrl(s3, cmd, { expiresIn: 60 }); // 60s
}

// After client uploads, call DB to update users.avatar_key, avatar_content_type, avatar_size_bytes, avatar_uploaded_at
````

Security & UX checklist (short)
- Validate file type & dimensions server-side (only allow image/png, image/jpeg, webp).
- Max file size (e.g., 5MB).
- Strip EXIF metadata, recompress/resize, create thumbnails.
- Scan uploads (optional) and enforce auth/ownership checks.
- Use UUIDs for object keys (avatars/{user_id}/{uuid}.webp) to avoid collisions.
- Use HTTPS + signed URLs for private objects; use CDN for public caching.
- Store only metadata and key in DB (not the binary).

If you want, I can add the exact SQL columns to your relational model file and a minimal presign+DB update endpoint in TypeScript.

## Field length constraints and error handling
Short answer: validate at three layers — UI (good UX), server (security & canonical checks), DB (final enforcement). Never rely on DB errors as your only UX.

How to do it (concise):

- UI
  - input maxlength + client-side check + live counter to prevent user from typing too long.
  - Example: maxlength attribute and show remaining chars.
````html
<!-- client -->
<input name="username" maxlength="25" />
<span id="count">25</span>
````
- Server (required)
  - enforce the same rule (and normalize Unicode) with a validation library (zod/joi) before DB writes.
````ts
// server (example, using zod)
import { z } from "zod";
const userSchema = z.object({ username: z.string().min(3).max(25).transform(s => s.normalize('NFC')) });
// use userSchema.parse(req.body) and return 400 with field-specific message on failure
````
- Database (last line of defense)
  - add DB constraints so bad/buggy clients or races can't corrupt data:
    - VARCHAR(n) or CHECK (char_length(username) <= n)
````sql
CREATE TABLE users (
  user_id uuid PRIMARY KEY,
  username text NOT NULL CHECK (char_length(username) BETWEEN 3 AND 25)
);
````
  - Use char_length for character counts (handles multi‑byte UTF‑8 better than byte length).

- Error handling / mapping
  - Catch DB errors and translate them to friendly API responses; do NOT dump raw DB error to clients.
  - Postgres SQLSTATE codes to map:
    - length/constraint violation (e.g., char limit) → SQLSTATE '22001' or your CHECK constraint name
    - unique violation → '23505'
````js
// Node/pg example
try { await db.query(...); }
catch (err) {
  if (err.code === '23505') return res.status(409).json({ field: 'username', msg: 'already taken' });
  if (err.code === '22001' || err.constraint === 'users_username_check') return res.status(400).json({ field:'username', msg:'too long' });
  // fallback: log and return generic 500
}
````
- UX notes
  - Validate on client for immediate feedback, but always re-check server-side.
  - Normalize strings (NFC) before length checks and uniqueness checks.
  - Keep DB messages generic; return localized, field-specific messages from your API.

That pattern gives best UX and robust security.

## References
- [How Discord stores Billions of Messages - Discord](https://discord.com/blog/how-discord-stores-billions-of-messages)
- [What’s the Difference Between MongoDB and PostgreSQL? - AWS](https://aws.amazon.com/compare/the-difference-between-mongodb-and-postgresql/)
- [What is NoSQL? - AWS](https://aws.amazon.com/nosql/)