# Application Tracker

A small full-stack application for keeping a job hunt in one place: every application, the date it went out, the company's deadline, the current status, and a history of how that status changed. It replaces the spreadsheet-plus-notes-app arrangement most people use while applying, and it answers the two questions that actually matter each morning: what is still active, and what is due next.

Built as a MERN project: MongoDB for storage, Express and Node.js for the API, React for the interface.

![Dashboard](docs/screenshots/01-dashboard.png)

## Features

- **Application list** with live filters by status and type, free-text search across company, role, source and notes, and sorting by newest, oldest, deadline or company name.
- **Create and edit** applications through a form with client-side layout and server-side validation; field-level errors are shown next to the field that failed.
- **Status changes** through a dedicated control that moves an application between `Applied`, `Assessment`, `Interview`, `Offer` and `Rejected`, and appends a timestamped entry to the application's history on every change.
- **Status history** per application, shown by expanding a row, so the timeline of a single application is visible without leaving the list.
- **Summary strip** with counts per status (total, active, interviews, offers, rejected) and the next three upcoming deadlines.
- **Seed script** with synthetic data so the app can be run and demonstrated without any real personal data.
- **API tests** covering the create, read, filter, update, status-change, delete and stats paths, including the error cases.
- **Responsive layout** that works down to phone width.

## Screenshots

| Status history | New application |
| --- | --- |
| ![Status history](docs/screenshots/02-status-history.png) | ![New application form](docs/screenshots/03-new-application.png) |

| Validation errors | Filtered view | Mobile |
| --- | --- | --- |
| ![Validation errors](docs/screenshots/04-validation-errors.png) | ![Filtered view](docs/screenshots/05-filtered-view.png) | ![Mobile](docs/screenshots/06-mobile.png) |

## Technologies

| Layer | Technology | Why |
| --- | --- | --- |
| Database | MongoDB 7 with Mongoose 8 | Documents fit an application record naturally, and the embedded `history` array keeps a status timeline without a second collection. |
| API | Node.js 18+, Express 4 | Small surface, explicit middleware chain, easy to read top to bottom. |
| Validation | Hand-written validator module | The rules are short, and keeping them in one file makes them easier to follow than a declarative schema library for this size. |
| Frontend | React 18 with Vite | Component state is enough here; no router or global store is needed for a single screen. |
| Tests | `node:test`, Supertest, `mongodb-memory-server` | Real HTTP requests against a real MongoDB, with nothing to install or clean up between runs. |

## Architecture

```
React (Vite)  ──HTTP/JSON──▶  Express routes  ──▶  controllers  ──▶  Mongoose model  ──▶  MongoDB
                                     │                  │
                               validation          error handler
                               middleware          (single JSON shape)
```

The frontend is a single page. It calls the API through one small `fetch` wrapper, keeps the list and the summary in component state, and re-fetches after every mutation so the screen always reflects what the database holds. In production Express serves the built React bundle from the same origin, so there is no separate frontend server and no CORS hop.

The API is deliberately layered: routes only declare paths and attach middleware, controllers hold the request logic, the model owns the schema and the history rule, and one error handler turns every thrown error into the same JSON shape.

```
job-application-tracker/
├── client/
│   ├── index.html                  Vite entry page
│   ├── vite.config.js              Dev server and /api proxy to :5000
│   └── src/
│       ├── main.jsx                React root
│       ├── App.jsx                 Page state: filters, loading, errors, modal
│       ├── format.js               Date formatting and "days until" helpers
│       ├── api/client.js           fetch wrapper + typed error class
│       ├── components/
│       │   ├── SummaryStrip.jsx    Counts and next three deadlines
│       │   ├── Filters.jsx         Search, status, type, sort, new button
│       │   ├── ApplicationList.jsx Rows, expandable history, status control
│       │   ├── ApplicationForm.jsx Create/edit modal with field errors
│       │   └── StatusBadge.jsx     Status pill with its colour
│       └── styles.css              All styling, no CSS framework
├── server/
│   ├── .env.example                MONGO_URI and PORT
│   ├── seed/seed.js                Synthetic data (14 applications)
│   ├── tests/applications.test.js  API tests against in-memory MongoDB
│   └── src/
│       ├── server.js               Loads env, connects DB, starts HTTP server
│       ├── app.js                  Express app, middleware, route mounting
│       ├── config/db.js            Mongoose connect/disconnect
│       ├── models/Application.js   Schema, enums, indexes, history hook
│       ├── routes/                 applicationRoutes.js, statsRoutes.js
│       ├── controllers/            applicationController.js (all handlers)
│       ├── validators/             Request body validation rules
│       ├── middleware/             validate.js, errorHandler.js
│       └── utils/                  ApiError, asyncHandler
├── docs/screenshots/               Screenshots used in this README
├── package.json                    Root scripts that delegate to client/server
└── .gitignore
```

## Data model

One collection, `applications`, one document per application.

| Field | Type | Notes |
| --- | --- | --- |
| `company` | string, required | Trimmed, max 120 characters. |
| `role` | string, required | Trimmed, max 160 characters. |
| `type` | string, required | `internship` or `full-time`. |
| `source` | string | Where the application came from, e.g. LinkedIn. |
| `link` | string | Optional posting URL; must be `http(s)` if present. |
| `appliedOn` | date | Defaults to now. |
| `deadline` | date or null | Optional. |
| `status` | string | One of `Applied`, `Assessment`, `Interview`, `Offer`, `Rejected`; defaults to `Applied`. |
| `notes` | string | Free text, max 2000 characters. |
| `history` | array of `{ status, changedAt }` | Appended automatically on every status change. |
| `createdAt` / `updatedAt` | date | Managed by Mongoose timestamps. |

Example document:

```json
{
  "_id": "658f1c2a9b1e4a0012a3b4c5",
  "company": "Northwind Analytics",
  "role": "Backend Engineering Intern",
  "type": "internship",
  "source": "LinkedIn",
  "link": "https://example.com/northwind/backend-intern",
  "appliedOn": "2026-11-29T03:30:00.000Z",
  "deadline": null,
  "status": "Interview",
  "notes": "Two rounds: a 45-minute API design chat, then a take-home.",
  "history": [
    { "status": "Applied", "changedAt": "2026-11-29T03:30:00.000Z" },
    { "status": "Assessment", "changedAt": "2026-12-04T03:30:00.000Z" },
    { "status": "Interview", "changedAt": "2026-12-16T03:30:00.000Z" }
  ],
  "createdAt": "2026-11-29T03:30:00.000Z",
  "updatedAt": "2026-12-16T03:30:00.000Z"
}
```

The history rule lives in a Mongoose `pre('save')` hook rather than in the controller. That way a status change is recorded whether it arrives through `PATCH /api/applications/:id/status`, through a general `PATCH /api/applications/:id`, or from a future import script.

## API

Base URL: `/api`. All responses are JSON. Errors always look like `{ "error": { "message": "...", "details": { ... } } }`.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/applications` | List applications. Query: `status`, `type`, `q` (search), `sort` (`newest`, `oldest`, `deadline`, `company`, `updated`). |
| `POST` | `/api/applications` | Create one. Returns `201` with the created document. |
| `GET` | `/api/applications/:id` | Fetch one. `404` if it does not exist. |
| `PATCH` | `/api/applications/:id` | Update any subset of fields. |
| `PATCH` | `/api/applications/:id/status` | Change status and append a history entry. Body: `{ "status": "Interview" }`. |
| `DELETE` | `/api/applications/:id` | Delete one. Returns `204`. |
| `GET` | `/api/stats` | `total`, `byStatus`, `byType`, `active` and the next three upcoming deadlines. |
| `GET` | `/api/health` | Liveness check. |

Status codes used: `200` success, `201` created, `204` deleted, `400` validation or malformed input, `404` unknown id or route, `409` duplicate key, `500` unexpected server error.

Examples:

```bash
# list, filtered and sorted
curl "http://localhost:5000/api/applications?status=Interview&sort=deadline"

# create
curl -X POST http://localhost:5000/api/applications \
  -H 'Content-Type: application/json' \
  -d '{"company":"Acme","role":"Backend Intern","type":"internship","appliedOn":"2026-12-20"}'

# move an application forward
curl -X PATCH http://localhost:5000/api/applications/<id>/status \
  -H 'Content-Type: application/json' \
  -d '{"status":"Assessment"}'
```

## Setup and installation

Requirements: Node.js 18 or newer, and either a local MongoDB server or a free MongoDB Atlas cluster.

```bash
git clone <repository-url>
cd job-application-tracker

# install both workspaces (server and client)
npm run setup
```

Create the environment file. `.env.example` sits in `server/`:

```bash
cp server/.env.example server/.env
# then edit server/.env if your MongoDB is not on the default local port
```

If you are using Atlas, paste the connection string into `MONGO_URI`. Nothing else needs configuring, and the file is git-ignored.

## Running the application

**Development** (two terminals, with Vite's hot reload and a proxy from `/api` to port 5000):

```bash
npm run dev:server     # Express API on http://localhost:5000
npm run dev:client     # React app on http://localhost:5173
```

**Production-style** (one process, Express serves the built React app):

```bash
npm run build          # builds client/dist
npm start              # serves API + UI on http://localhost:5000
```

**Seed the database** with 14 synthetic applications (fictional companies, no personal data):

```bash
npm run seed           # refuses to overwrite an existing collection
npm run seed -- --force
```

## Testing

```bash
npm test
```

The suite starts an in-memory MongoDB through `mongodb-memory-server`, so it does not touch the database you are using for the app. The first run downloads a MongoDB binary (about 100 MB) and caches it; later runs are fast.

Covered: creation with defaults and initial history entry, required-field and enum validation, malformed JSON, listing with status/type filters and text search, `404` and `400` on bad ids, partial updates, status changes appending history in order, rejection of an invalid or no-op status change, delete followed by `404`, stats counts and the upcoming-deadline rule, and the JSON `404` for unknown routes.

The user interface was exercised end to end against the running app (create, status change, expand history, delete, filter, search, form validation) while taking the screenshots in this README.

## Known limitations

- **Single user, no authentication.** There is no login, so it is meant to run locally or behind something that already handles access. Adding auth would mean a `user` reference on the model and a filter on every query.
- **No pagination.** The list returns everything that matches. That is fine for a few hundred applications; a real deployment would add `limit`/`skip` or cursor paging.
- **Search is a case-insensitive regular expression, not a text index.** Simple and predictable for this size, but it will not rank results and it does not stem words.
- **Deadlines are dates without a time or timezone.** "Due today" means the calendar date in the server's timezone, which is deliberate for deadlines but would need care if the app were used across timezones.
- **Delete uses the browser's `confirm()` dialog** rather than a custom modal, and there is no undo.
- **History entries cannot be edited or removed.** The array is append-only by design.
- **No automated UI tests in the repository.** The interface was verified manually; the automated coverage is on the API.
- **One collection only.** Notes, contacts and interview rounds are free text rather than their own records.

## AI development experience with Code0

> **To be completed by Soham.** This section must describe 3 to 5 real development activities where Code0 was used, what it suggested, what was checked independently, and how it turned out. Write it from your own Code0 sessions; do not invent entries.

Suggested structure for each entry:

**1. <Activity, e.g. understanding the status-history rule>**
- What I asked Code0:
- What it suggested:
- What I verified independently:
- Outcome:

**2. <Activity, e.g. writing the validation middleware>**

**3. <Activity, e.g. debugging a failing test>**

**4. <Activity, e.g. reviewing the React component state flow>**

**5. <Activity, e.g. refactoring the controller>**

## License

MIT
