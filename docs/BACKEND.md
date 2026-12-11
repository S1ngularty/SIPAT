# SIPAT Backend

Backend API for SIPAT — a crop disease and pest identification system. Farmers
submit a short video of their crops; the system detects visible conditions and
returns an interpretation with recommendations.

---

## 1. Overview

The backend is a layered **Express 5 + TypeScript (ESM)** application with two
independent runtime processes that share the same codebase and database:

| Process      | Entry point          | Responsibility                                      |
| ------------ | -------------------- | --------------------------------------------------- |
| **API**      | `src/server.ts`      | HTTP endpoints, auth, video upload orchestration    |
| **Worker**   | `src/worker.ts`      | Consumes the AI queue and runs the detection pipeline |

| Concern          | Technology                          |
| ---------------- | ----------------------------------- |
| HTTP             | Express 5 (`express`)               |
| Auth             | Clerk (`@clerk/express`)            |
| Database         | MongoDB via Mongoose                |
| Queue / cache    | Redis via `ioredis` + `bullmq`      |
| Realtime         | Socket.IO (in-memory adapter)       |
| Object storage   | Cloudflare R2 (`@aws-sdk/client-s3`)|
| AI detection     | FastAPI service                     |
| Interpretation   | Groq LLM (`groq-sdk`)               |
| Validation       | Zod                                 |

```
Client ──▶ API (server.ts) ──▶ R2 (presigned upload)
                │
                ▼
            Redis queue ──▶ Worker (worker.ts) ──▶ FastAPI ──▶ Groq
                                        │
                                        ▼
                                   MongoDB (diagnoses)
```

---

## 2. Entry & Bootstrap

- **`server.ts`** — loads `.env` (via `dotenv`), dynamically imports `app.ts`
  and the Mongo connector, creates the HTTP server, attaches the Socket.IO
  realtime channel, connects to the database, and listens on
  `0.0.0.0:$PORT` (default `3000`).
- **`worker.ts`** — loads `.env`, imports the Mongo connector and the AI worker,
  then connects to the database. Imports are dynamic so env/config
  initialization happens before modules are evaluated.
- **`app.ts`** — builds the Express app. Middleware mount order:

  ```
  cors → urlencoded → json → /internal/realtime → cookieParser → clerkMiddleware → requestLogger → /api/v1 router
  ```

  Also exposes a plain `GET /ping` liveness endpoint.

---

## 3. Routing

`src/routes/index.route.ts` mounts everything under `/api/v1`:

```
GET  /api/v1/health          → inline health check (status, timestamp)
     /api/v1/signup          → sign-up profile sync route
     /api/v1/users           → user routes
     /api/v1/videos          → video routes
     /api/v1/diagnosis       → diagnosis routes
     /api/v1/admin           → city admin monitoring / evidence review routes
     /api/v1/crop-problems   → crop problem reference routes
     /api/v1/chatbot         → chatbot routes
     /api/v1/weather         → weather routes (Open-Meteo proxy)
```

Each module owns its own `Router` in `<module>.route.ts`. Middleware is applied
at the router level (see §4 for auth details).

| Method   | Path                                  | Auth        | Handler                              |
| -------- | ------------------------------------- | ----------- | ------------------------------------ |
| POST     | `/signup`                             | session     | `findOrCreateUser`                   |
| GET      | `/users/me`                           | session     | `getCurrentUser`                     |
| PATCH    | `/users/me`                           | session     | `updateCurrentUser`                  |
| PUT      | `/users/me/preferred-crops`           | session     | `updatePreferredCrops`               |
| POST     | `/users/city-admin/register`          | session     | `registerCityAdmin`                  |
| GET      | `/users/stats/overview`               | admin       | `getUserStats`                       |
| GET      | `/users`                              | admin       | `getUsersList`                       |
| GET      | `/users/:userId`                      | admin       | `getUserById`                        |
| PATCH    | `/users/:userId/role`                 | admin       | `updateUserRole`                     |
| PATCH    | `/users/:userId/deactivate`           | admin       | `deactivateUser`                     |
| PATCH    | `/users/:userId/reactivate`           | admin       | `reactivateUser`                     |
| DELETE   | `/users/:userId`                      | admin       | `deleteUser`                         |
| POST     | `/videos/upload`                      | session     | `createVideoUpload`                  |
| PATCH    | `/videos/:videoId/uploaded`           | session     | `updateVideoUploadStatus`            |
| DELETE   | `/videos/:videoId`                    | session     | `deleteVideo`                        |
| POST     | `/videos/:videoId/retry`              | session     | `retryVideo`                         |
| POST     | `/diagnosis`                          | —           | `create`                             |
| GET      | `/diagnosis/list`                     | —           | `getDiagnosisList`                   |
| GET      | `/diagnosis/:diagnosisId`             | —           | `getById`                            |
| PUT      | `/diagnosis/:diagnosisId`             | —           | `updateResults`                      |
| PATCH    | `/diagnosis/:diagnosisId`             | —           | `renameDiagnosis`                    |
| GET      | `/diagnosis/video/:videoId`           | —           | `getByVideoId`                       |
| DELETE   | `/diagnosis/video/:videoId`           | —           | `deleteByVideoId`                    |
| GET      | `/admin/dashboard?range=<range>`      | admin/city_admin | `getDashboard`                  |
| GET      | `/admin/videos`                       | admin/city_admin | `getVideos`                     |
| GET      | `/admin/videos/:videoId`              | admin/city_admin | `getVideo`                      |
| GET      | `/admin/farmers`                      | admin/city_admin | `getFarmers`                    |
| DELETE   | `/admin/diagnoses/:diagnosisId/evidence/:trackId` | admin/city_admin | `removeEvidence`    |
| PATCH    | `/admin/diagnoses/:diagnosisId/evidence/:trackId` | admin/city_admin | `correctEvidence`   |
| POST     | `/admin/diagnoses/:diagnosisId/reanalyze` | admin/city_admin | `reanalyze`                  |
| GET      | `/crop-problems`                      | —           | `getList`                            |
| GET      | `/crop-problems/slug/:slug`           | —           | `getBySlug`                          |
| GET      | `/crop-problems/:identifier`          | —           | `getByIdentifier`                    |
| POST     | `/crop-problems`                      | admin       | `create`                             |
| POST     | `/crop-problems/bulk`                 | admin       | `bulkUpsert`                         |
| PATCH    | `/crop-problems/:identifier`          | admin       | `update`                             |
| DELETE   | `/crop-problems/:identifier`          | admin       | `delete`                             |
| POST     | `/chatbot/message`                    | session     | `sendMessage`                        |
| GET      | `/weather`                            | —           | `getCurrentWeather`                  |

`/admin/dashboard` accepts `range=24h|3d|7d|30d|all` (default `7d`). The range
filters every dashboard aggregation by the video's `createdAt` timestamp:
status counts, active farmers, diagnoses, findings, map points, and recent
videos. `mapPoints` still includes only videos with numeric coordinates.

---

## 4. Middleware

`src/middleware/`

- **`auth.middleware.ts`** — `AuthMiddleware` class.
  - `requireSession` — reads `getAuth(req)`; rejects with `401` if there is no
    valid session, otherwise assigns `req.auth` and continues.
  - `requireRole(role | role[])` — factory that looks up the user by Clerk ID and
    rejects with `403` when the role is not in the allowed set. Used for the
    admin-only user routes and the `admin`/`city_admin` monitoring routes.
- **`requestLogger.middleware.ts`** — logs each finished request (timestamp,
  method, URL, status, duration, IP) as JSON to `logs/requests.log`. Writes are
  serialized through a promise queue; the log rotates on size (`MAX_LOG_SIZE`)
  and old files are pruned beyond `MAX_TOTAL_SIZE`.

---

## 5. Modules (vertical slices)

Every module follows the same shape:

```
route → controller → service → repository → model
              └── types / validation / dto
              └── index.ts  (composition root: instantiates + wires dependencies)
```

- **Controller** — parses/validates the request, calls the service, wraps the
  response. Holds no business logic.
- **Service** — business rules and orchestration; calls repositories and
  integrations.
- **Repository** — the only layer that touches Mongoose models.
- **`index.ts`** — constructs the repository → service → controller graph and
  exports the singletons the routes import. This is manual dependency injection.

### `modules/user`

- **Model** `users` — `clerkId` (unique), `email` (unique, lowercased), `name`,
  `role` (`user` | `admin` | `city_admin`), `phoneNumber`, nested `farmLocation`
  (province/municipality/barangay), `preferredCrops`
  (`tomato`/`eggplant`/`pepper`/`potato`), `isActive`, `lastLoginAt`.
- **Sign-up sync** — `POST /api/v1/signup` (`findOrCreateUser`, session
  required) stores the non-sensitive profile of a freshly authenticated Clerk
  user. The email/name come from the Clerk profile (request body as fallback),
  the role is always `"user"`, and the copy is idempotent: an existing user is
  returned unchanged (only `lastLoginAt` is bumped). Credentials such as the
  password are owned by Clerk and are never accepted or persisted here; responses
  go through a whitelist so no other fields can leak.
- **City admin provisioning** — `POST /api/v1/users/city-admin/register`
  (`registerCityAdmin`, session required) creates the SIPAT profile for a Clerk
  account that has none, or promotes an existing profile to `city_admin`. It
  reads identity fields from Clerk, so it takes no request body. The hidden web
  admin guard calls it when `/users/me` returns `404`, which makes a fresh
  registration usable immediately. The endpoint is available to any
  authenticated Clerk account; gate it with an invite code or allowlist before
  production.
- **Service** is a static class: profile updates, role changes, soft
  deactivation/reactivation, hard delete, paginated listing, and stats.
- **Validation** uses Zod schemas (`signupSchema`, `updateProfileSchema`,
  `updateRoleSchema`, `getUsersQuerySchema`, ...). Controllers call `safeParse`
  and return `400` on failure.
- **Profile updates** — `PATCH /api/v1/users/me` accepts `name`,
  `phoneNumber`, `farmLocation`, `preferredCrops`, and
  `isSeenRegistrationBoard`. The response mirrors `GET /users/me` (including
  `clerkId`, `isActive`, `lastLoginAt`, and `createdAt`) so the web guard can
  replace its cached profile after a settings save. The city admin Settings page
  stores its workspace city and province in the existing
  `farmLocation.municipality` / `farmLocation.province` paths rather than a
  separate admin-city field.
- Guards against self-deactivation and self-deletion.

### `modules/video`

- **Model** `videos` — `userId`, `storageKey` (unique), `idempotencyKey`,
  `originalFileName`, `contentType`, `fileSize`, optional `location`
  (`{ latitude, longitude }`, embedded, `null` when the client had no fix),
  `status`, `processedAt`.
- **Status lifecycle:** `pending_upload → uploaded → processing → completed`
  (or `failed` / `cancelled`).
- **Validation** (`validateVideoUpload`) restricts MIME types to
  `mp4`/`quicktime`/`webm` and enforces a 100 MB max. `validateVideoLocation`
  accepts omitted/`null` coordinates and otherwise requires finite values
  inside the legal latitude/longitude ranges.
- **`createUpload`** validates input (including the optional capture location),
  checks the `Idempotency-Key`, then either re-issues a presigned URL for an
  existing record or creates a new one. Video objects are keyed as
  `videos/{userId}/{videoId}/{fileName}.{ext}`.
- **`updateUploadedVideoStatus`** marks the video `uploaded` and enqueues an
  `ai-processing` job.
- **`deleteVideo`** (route handler `deleteVideoForUser`) deletes an owned video
  from the `videos` collection together with its diagnosis and every stored
  object (prefix delete on `videos/{userId}/{videoId}/`). It works for any
  status, so failed/cancelled videos with no diagnosis can be removed.
- **`retryVideoProcessing`** accepts only `failed` / `cancelled` videos: it
  drops any partial diagnosis, resets the status to `uploaded`, and enqueues a
  fresh `ai-processing` job.
- **`ai-processing.service.ts`** — the worker-side pipeline: set `processing`,
  build a download URL, call FastAPI and fetch the current weather for the
  video's location in parallel, optionally call Groq with both, create the
  diagnosis, then set `completed`/`failed` (see §7).

### `modules/diagnosis`

- **Model** `diagnoses` — `diagnosisName`, `videoId` (ObjectId ref `Video`,
  unique), `results[]` (`trackId`, `crop`, `condition`, `confidence`,
  `duration`, `observations`, `evidenceKey`), `analysis`
  (`summary`, `recommendations[]` as `{ text, actionRef? }`, `terms[]`, and
  `actions[]` — the unique action-reference records resolved from
  `action_reference` for the refs the LLM used).
- **Service** — create (rejects duplicates per video), paginated list, fetch by
  ID / video ID, update results, rename, delete by video ID (also deletes the
  video; resolves to `null` when there is no diagnosis, e.g. a failed/cancelled
  video).
- **Retrieval with URLs** — `getDiagnosisById` maps each result's `evidenceKey`
  and the video's `storageKey` to signed R2 download URLs before returning.
- The list query uses a Mongo aggregation (`$lookup` into `videos` + `$facet`
  for pagination).

### `modules/admin`

- **Purpose** — city-wide monitoring for `admin` / `city_admin` users. It reads
  the existing `users`, `videos`, and `diagnoses` collections; no barangay,
  technician, or extra monitoring fields are required.
- **Dashboard** — range-filtered counts by video status, active farmers (distinct
  video owners in the range), total diagnoses/findings, location coverage, top
  conditions/crops by occurrence percentage, map points for videos with numeric
  coordinates, and recent videos. Videos without coordinates are omitted from
  `mapPoints` but still contribute to the finding percentages.
- **Video list/detail** — every farmer's videos, including `uploaded` and
  `processing`, with farmer name/email and diagnosis summary. Detail resolves
  the video, thumbnail, and evidence crops to signed R2 URLs.
- **Evidence corrections** — `PATCH` corrects `crop` / `condition`;
  `DELETE` removes the evidence. Both archive the original result first, then
  update the diagnosis and regenerate the written Groq analysis from the
  remaining evidence. This is not a YOLO re-run. `POST .../reanalyze` retries the
  written analysis without changing evidence.
- **Archive** — `modules/evidence-correction` persists the original result in the
  `evidence_corrections` collection. The evidence crop is copied to
  `evidence-corrections/{videoId}/{trackId}-{timestamp}.jpg` when possible; the
  record still stores the original key if the copy fails.

### `modules/realtime`

- **Socket server** — `attachRealtime(server)` attaches Socket.IO to the existing
  HTTP server in `server.ts` at the default `/socket.io` path (not under
  `/api/v1`). The handshake accepts `auth.token` (or a Bearer header), verifies
  it with `CLERK_SECRET_KEY`, then reads the matching SIPAT profile. Only
  `admin` / `city_admin` roles can register; everyone else receives
  `City admin access required`. Authorised sockets join the `city-admin` room.
- **In-memory fan-out** — Socket.IO uses its default in-memory adapter.
  `publishVideoUpdate()` emits lightweight `video.updated` events on an
  in-process Node `EventEmitter`; `attachRealtime()` subscribes and forwards
  them to the `city-admin` room. No Redis adapter or pub/sub channel is used.
- **Worker bridge** — the API process owns the sockets, but AI processing runs
  in `worker.ts`. The worker forwards events with
  `POST /internal/realtime/video-updated` (outside `/api/v1`). By default only
  loopback callers are accepted; set `INTERNAL_API_SECRET` to require the
  `x-internal-secret` header, and `INTERNAL_API_URL` when the worker does not
  run on the API host. The URL defaults to `http://127.0.0.1:$PORT`. This is a
  single-API-instance realtime setup; horizontal scaling would need a shared
  adapter.
- **Publishers** — events are emitted for `pending_upload` on create, `uploaded`
  after the R2 upload is confirmed or a retry is queued, and
  `processing` / `completed` / `failed` from the AI worker.
- **Client behavior** — the admin dashboard, reports list, and report detail
  refetch on `video.updated`. The reports list returns to page 1 so a newly
  created recording appears at the top regardless of its status.

### `modules/crop-problem`

- **Model** `crop_problems` — the reference catalog of diseases, pests, and
  healthy states. Key fields: `id` (stable human-authored record ID, unique),
  `slug` (unique), `name`, `localName`, `type` (`disease` | `pest` | `healthy`),
  `category`, `scientificName`, nested `description` (`tl`/`en`),
  `affectedCrops[]`, `affectedParts[]`, `symptoms[]`, `favorableConditions[]`,
  `transmission[]`, `severity` (`low` | `medium` | `high`),
  `differentialDiagnosis[]`, `management[]`, `treatments[]`
  (`category`/`examples`/`cautions`), `actionRefs[]` (pointers to
  `agricultural_actions`), nested `safety`, `diagnosisGuidance[]`, `media[]`,
  and nested `metadata` (version/sources/review date/status). The schema disables
  Mongoose's `id` virtual so the persisted `id` path is preserved.
- **Service** — create (guards duplicate `id`/`slug`), idempotent bulk upsert
  (matched on `id`), fetch by `id`/`_id`/`slug`, paginated + filtered list,
  update, and delete.
- **Validation** (`cropProblem.validation.ts`, Zod) is tolerant on import:
  list-like fields accept a bare string or an array, and `treatments`/`media`
  accept a string, an object, or an array of either.
- **Seeding** — `npm run seed:crop-problems` (from `backend/`) reads
  `seeds/crop-problems.json` and upserts idempotently. Flags: `--file <path>`,
  `--dry-run`, `--drop`. The admin `POST /crop-problems/bulk` endpoint runs the
  same validation path.

### `modules/chatbot`

- **No model/repository yet** — conversations are client-owned and sent back on
  every request, so nothing is persisted server-side.
- **Service** — normalizes history (trims, drops empty turns, keeps the latest
  20), enforces a 4000-character limit per message, then calls
  `groqClient.getChatbotCompletion(...)`. Throws when Groq returns no answer.
- **Controller** — validates `messages[]` (role `user` | `assistant`, non-empty
  content), the optional diagnosis `context`, `temperature` (0–2), and
  `maxCompletionTokens`. Responds with
  `{ role: "assistant", content, highlightTerms[], boldTexts[] }`.
- **Route** — `POST /chatbot/message`, session-protected via
  `AuthMiddleware.requireSession`.
- **Structured replies** — Groq is asked for JSON only
  (`{ message, highlightTerms, boldTexts }`). The client parses and validates
  it, retries up to 3 times on malformed output, and drops metadata entries
  that do not appear verbatim in `message` before returning. Formatting
  metadata stays client-side; the API's `messages[]` accepts only
  `{ role, content }`.

### `modules/weather`

- **No model** — weather is read-through, not persisted.
- **Endpoint** — `GET /api/v1/weather?lat=..&lon=..`. Both coordinates are
  optional, but they must be supplied together (validated by
  `weatherQuerySchema`); with neither, the service uses
  `DEFAULT_LOCATION` (Cabanatuan City, Nueva Ecija).
- **Public** — local weather carries no user data, so the route needs no Clerk
  session (the mobile home screen can load it before/without a token).
- **Service** — normalizes coordinates, caches readings in memory for 10
  minutes (~1 km buckets, keyed by `lat/lon` rounded to 2 decimals), and maps
  the integration's reading to the `WeatherSnapshot` response. Throws when the
  provider is unreachable.
- **Controller** — returns `400` for invalid coordinates and `502` when the
  provider fails, plus `Cache-Control: public, max-age=600`. Response fields:
  `location { latitude, longitude, timezone }`, `observedAt`, `temperatureC`,
  `feelsLikeC`, `humidityPct`, `precipitationMm`, `precipitationChancePct`,
  `windKph`, `windDirectionDeg`, `weatherCode`, `condition`, `isDay`.

---

## 6. Integrations

`src/integrations/` — thin wrappers around external services, each exporting a
singleton.

- **`storage/r2.client.ts`** — `R2Client` over the S3 SDK.
  - `createUploadUrl(storageKey, contentType)` — presigned `PutObject` (300 s).
  - `createDownloadUrl(storageKey, expiresIn=300)` — presigned `GetObject`.
  - `deleteObject(storageKey)`.
- **`fastApi/fastapi.client.ts`** — `FastAPIClient.aiProcess({ video_url,
  storage_key })` → `POST {FASTAPI_URL}/api/v1/detection/process`. Returns
  `{ success, results[] }` (raw detections) or `null` on error.
- **`open-mateo/weather.client.ts`** — `WeatherClient.getCurrentWeather({
  latitude, longitude })` calls the keyless Open-Meteo forecast API
  (`https://api.open-meteo.com/v1/forecast`) with an 8 s abort timeout. It asks
  for the `current` block plus `hourly=precipitation_probability`, maps WMO
  weather codes to labels, converts the provider's local timestamp + UTC offset
  to a real ISO instant, and resolves a `WeatherReading` (or `null` on any
  upstream/transport failure).
- **`groq/groq.client.ts`** — `GroqClient.getGroqChatCompletion(detections,
  weather?, actionReferences?)` sends `{ detections, weather, actionRefs }` to
  model `openai/gpt-oss-120b` with a detailed Tagalog system prompt and JSON
  response format, returning `{ summary, recommendations[], terms[] }`.
  `weather` is an optional `WeatherSnapshot`: its conditions are passed as
  supplementary context (the prompt tells the model to treat them only as a
  possible contributing factor and never to invent weather data).
  `actionReferences` is the optional list of action commands from
  `action_reference`; the model may attach one exact `actionRef` to a
  recommendation or omit it. The LLM only interprets detection output; it does
  not detect. `ai-processing.service` then resolves every used ref against the
  database and attaches the unique records as `analysis.actions`.
  - `getChatbotCompletion({ messages, context?, temperature?,
    maxCompletionTokens? })` — multi-turn chat for the chatbot feature. Uses
    JSON response format and returns a validated
    `{ message, highlightTerms[], boldTexts[] }`: the message must be a
    non-empty string, metadata arrays are trimmed/de-duplicated and filtered to
    entries that appear verbatim in the message, and malformed answers are
    retried up to 3 times. Keeps the last 20 turns, optionally accepts a
    diagnosis snapshot (`crop`, `condition`, `summary`, `recommendations`) as
    reference context, and returns `null` when no valid answer is produced.

---

## 7. Infrastructure & Jobs

- **`infrastructure/redis/redis.client.ts`** — a shared `ioredis` connection
  (`maxRetriesPerRequest: null`) used by both the BullMQ queue and worker. Redis
  is not part of the realtime/Socket.IO path anymore.
- **`jobs/queues/ai.queue.ts`** — BullMQ `Queue` named `ai-processing`.
- **`jobs/workers/ai.worker.ts`** — BullMQ `Worker` for `ai-processing`. Each
  job carries `{ videoId }` and calls
  `aiProcessingService.processVideo(videoId)`. Logs `completed` / `failed`
  events.

### `ai-processing.service` pipeline

1. Set video status → `processing` (with `processedAt`).
2. Build a signed R2 download URL for the video.
3. Call `fastAPIClient.aiProcess(...)` and
   `weatherService.getCurrentWeather({ latitude, longitude })` in parallel,
   using the video's stored `location` (or the default farm location when it
   has none). A weather failure resolves to `null` and never fails the job.
4. On detection failure → status `failed`, throw.
5. If detections exist → `groqClient.getGroqChatCompletion(detections, weather)`
   for the analysis.
6. Map detections to diagnosis `results` and call
   `diagnosisService.createDiagnosis(...)`.
7. Set video status → `completed`.

The worker is started separately from the API (`npm run worker`), so the queue is
only consumed when that process is running.

---

## 8. Core / Shared

`src/core/`

- **`configs/env.config.ts`** — validates and exposes environment variables as a
  typed `env` object (R2, Mongoose, Redis, FastAPI, Groq). `requiredEnv()` throws
  at startup if a required variable is missing.
- **`configs/mongoose.config.ts`** — `connectDB()` connects to `DB_URI` and logs
  the connection host.
- **`types/api.type.ts`** — `ApiResponse<T>` envelope (`message`, `success`,
  `result`, optional `error`, `timestamp`, `meta`), plus `PaginationQuery`,
  `AuthUser`, `RequestContext`.
- **`types/express.d.ts`** — augments Express `Request` with Clerk's `auth`
  (with `userId` guaranteed) and an optional custom `user`.
- **`utils/response.util.ts`** — `wrapResponse(message, status, res, data, meta)`
  builds the standard response envelope; `success` is derived from `status < 400`.
- **`constants/roles.constant.ts`** — `SYSTEM_ROLES` (`admin`, `user`,
  `city_admin`) and the `ROLE_TYPES` union.

**Note:** some controllers return the `ApiResponse` shape inline instead of using
`wrapResponse`, so both conventions appear in the codebase.

---

## 9. Data Models

| Collection   | Key fields / indexes                                                       |
| ------------ | -------------------------------------------------------------------------- |
| `users`      | `clerkId` (unique), `email` (unique, sparse); indexes on `clerkId+isActive`, `role+isActive`, `farmLocation.province+municipality`, `preferredCrops` |
| `videos`     | `storageKey` (unique), `status`; indexes on `userId+createdAt`, `userId+status`, `status+createdAt` |
| `diagnoses`  | `videoId` (unique, ref `Video`); embedded `results[]`, `analysis`          |
| `evidence_corrections` | `videoId`, `diagnosisId`, `farmerUserId`, `adminUserId`, `action` (`removed`/`corrected`), embedded `original` result, optional `corrected` labels, archived evidence keys |
| `crop_problems` | `id` (unique), `slug` (unique); indexes on `type+severity`, `affectedCrops+type`, `category+severity`, and a text index over name/local/scientific name |

All schemas use `timestamps: true` and `versionKey: false` (except diagnoses,
which keeps defaults).

---

## 10. End-to-End Flow

```
1. POST /videos/upload              (client, session, Idempotency-Key header)
2.   → validate type/size/location, create video doc (pending_upload, with
       optional capture coordinates), return presigned URL
3. Client uploads file directly to R2
4. PATCH /videos/:videoId/uploaded  → status "uploaded" + enqueue ai-processing
5. Worker picks up job → aiProcessingService.processVideo(videoId)
6.   → status "processing", signed download URL
7.   → FastAPI /detection/process → detections, in parallel with the current
       weather for the video's location
8.   → Groq (detections + weather) → { summary, recommendations }
9.   → create diagnosis doc → status "completed"
10. GET /diagnosis/video/:videoId or /diagnosis/:diagnosisId
11.   → results + Groq analysis + signed evidence/video URLs
```

---

## 11. Configuration & Scripts

Required environment variables (validated at startup by `env.config.ts`):

| Variable              | Used for            |
| --------------------- | ------------------- |
| `PORT`                | API listen port     |
| `DB_URI`              | MongoDB connection  |
| `R2_ACCOUNT_ID`       | R2 / S3             |
| `R2_ACCESS_KEY_ID`    | R2 / S3             |
| `R2_SECRET_ACCESS_KEY`| R2 / S3             |
| `R2_BUCKET_NAME`      | R2 / S3             |
| `S3_API`              | R2 endpoint URL     |
| `REDIS_HOST`          | Queue / cache       |
| `REDIS_PORT`          | Queue / cache       |
| `FASTAPI_URL`         | AI detection service|
| `GROQ_API_KEY`        | Groq LLM            |
| `CLERK_*`             | Clerk auth          |
| `INTERNAL_API_URL`    | Worker → API realtime bridge URL (optional, default `http://127.0.0.1:$PORT`) |
| `INTERNAL_API_SECRET` | Shared secret for the realtime bridge (optional; required off-host) |
| `MAX_LOG_SIZE`        | Log rotation (MB, optional) |
| `MAX_TOTAL_SIZE`      | Log retention (MB, optional)|

npm scripts:

| Script          | Command                              | Purpose                     |
| --------------- | ------------------------------------ | --------------------------- |
| `npm run dev`   | `nodemon … tsx src/server.ts`        | API dev server (watch)      |
| `npm run worker`| `tsx src/worker.ts`                  | AI queue worker             |
| `npm run seed:crop-problems` | `tsx scripts/seed-crop-problems.ts` | Seed crop problem reference data |
| `npm run build` | `tsc` (cleans `dist/` first)         | Compile to `dist/`          |
| `npm start`     | `node dist/src/server.js`            | Run compiled API            |
| `npm test`      | `vitest`                             | Tests                       |
