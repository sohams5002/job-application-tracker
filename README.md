# Application Tracker

A small app for keeping a job hunt in one place. Every application, the date it went out, the deadline, the current status, and how that status got there. It replaces the spreadsheet-and-notes-app setup, and answers the two questions that come up every morning: what is still live, and what is due next.

Built with MongoDB, Express, React and Node.

![Dashboard](docs/screenshots/01-dashboard.png)

## What it does

- Lists applications with filters by status and type, a search box, and sorting by newest, oldest, deadline or company.
- Adds and edits applications through a form. The API validates the input and the field errors appear under the fields that failed.
- Moves an application between Applied, Assessment, Interview, Offer and Rejected. Every move is appended to that application's history with a timestamp.
- Shows the history for a single application by expanding its row.
- Keeps a summary at the top: counts per status, plus the next three deadlines.
- Ships with a seed script of fourteen fake applications, so it can be run without real data.
- Has API tests for the main paths and the error cases.

## Screenshots

| Status history | New application |
| --- | --- |
| ![Status history](docs/screenshots/02-status-history.png) | ![New application form](docs/screenshots/03-new-application.png) |

| Validation errors | Filtered view | Mobile |
| --- | --- | --- |
| ![Validation errors](docs/screenshots/04-validation-errors.png) | ![Filtered view](docs/screenshots/05-filtered-view.png) | ![Mobile](docs/screenshots/06-mobile.png) |

## Stack

- Node.js and Express for the API.
- MongoDB with Mongoose. One collection, with the status history embedded in the application document.
- React 18 with Vite for the frontend. No router and no state library; it is one screen.
- `node:test` and Supertest for the API tests, against an in-memory MongoDB.

## How it fits together

```
React ──HTTP/JSON──▶ Express routes ──▶ controllers ──▶ Mongoose model ──▶ MongoDB
                          │                 │
                    validation          error handler
```

Routes only declare paths and middleware. The controllers do the work. The model owns the schema and the rule that appends to history. Every thrown error goes through one handler that returns `{ "error": { "message", "details" } }`.

In production Express also serves the built React bundle, so there is one process and no CORS.

```
client/            React app (Vite)
  src/App.jsx      page state: filters, list, modal
  src/components/  summary strip, filters, list, form, status badge
  src/api/         fetch wrapper
server/
  src/app.js       Express setup and route mounting
  src/models/      Application schema and the history hook
  src/controllers/ handlers
  src/routes/      path definitions
  src/validators/  request body rules
  src/middleware/  validation and error handling
  seed/seed.js     fake data
  tests/           API tests
docs/screenshots/  images used here
```

## Data model

One document per application.

| Field | Type | Notes |
| --- | --- | --- |
| `company` | string | Required, up to 120 characters. |
| `role` | string | Required, up to 160 characters. |
| `type` | string | `internship` or `full-time`. |
| `source` | string | Where it came from, e.g. LinkedIn. |
| `link` | string | Optional, must be http or https. |
| `appliedOn` | date | Defaults to today. |
| `deadline` | date or null | Optional. |
| `status` | string | Applied, Assessment, Interview, Offer or Rejected. Defaults to Applied. |
| `notes` | string | Free text, up to 2000 characters. |
| `history` | array | `{ status, changedAt }`, appended on every status change. |

The history append lives in a `pre('save')` hook, so a status change is recorded whether it comes from `PATCH /:id/status`, from a general `PATCH /:id`, or from anything else that saves the document.

## API

| Method | Path | What it does |
| --- | --- | --- |
| GET | `/api/applications` | List. Query: `status`, `type`, `q`, `sort` (`newest`, `oldest`, `deadline`, `company`, `updated`). |
| POST | `/api/applications` | Create. |
| GET | `/api/applications/:id` | Fetch one. |
| PATCH | `/api/applications/:id` | Update fields. |
| PATCH | `/api/applications/:id/status` | Change status and append history. |
| DELETE | `/api/applications/:id` | Delete. |
| GET | `/api/stats` | Counts per status and the next three deadlines. |

```bash
curl "http://localhost:5000/api/applications?status=Interview&sort=deadline"

curl -X PATCH http://localhost:5000/api/applications/<id>/status \
  -H 'Content-Type: application/json' -d '{"status":"Assessment"}'
```

Errors come back as `400` for bad input, `404` for an unknown id or route, `409` for a duplicate key.

## Setup

You need Node 18 or newer and a MongoDB server, local or Atlas.

```bash
git clone <repository-url>
cd job-application-tracker
npm run setup                       # installs server and client
cp server/.env.example server/.env  # then set MONGO_URI if needed
```

`.env` is git-ignored. The defaults point at `mongodb://127.0.0.1:27017/job_tracker` on port 5000.

## Running it

During development, two terminals:

```bash
npm run dev:server   # API on :5000
npm run dev:client   # React on :5173, /api proxied to :5000
```

Or build the client and run one process:

```bash
npm run build
npm start            # everything on http://localhost:5000
```

Seed data (this clears the applications collection first):

```bash
npm run seed
```

## Tests

```bash
npm test
```

The suite starts its own in-memory MongoDB, so it never touches your data. The first run downloads a MongoDB binary (about 100 MB) and caches it.

It covers creating with defaults and the first history entry, required fields and bad enum values, malformed JSON, filters and search, unknown and malformed ids, partial updates, status changes appending history in order, a repeated status being rejected, delete followed by 404, and the stats counts and deadline rule.

I also clicked through the UI against the running app while taking the screenshots: create, change status, open the history, delete, filter, search, and submit the form empty to see the field errors.

## Known limitations

- No login. It is a single-user app, meant to run locally or behind something that already handles access.
- No pagination; the list returns everything that matches.
- Search is a case-insensitive regex, not a text index, so it does not rank or stem.
- Deadlines are plain dates with no time or timezone.
- Delete uses the browser's confirm dialog, and there is no undo.
- Only the API is covered by automated tests; the UI was checked by hand.

## AI development experience with Code0

> **Soham: fill this in from your own Code0 sessions before submitting.** Frigga asks for 3 to 5 activities, with what Code0 suggested, what you checked yourself, and the result.

**1. Activity**
- What I asked Code0:
- What it suggested:
- What I checked:
- Outcome:

**2. Activity**

**3. Activity**

**4. Activity**

**5. Activity**

## License

MIT
