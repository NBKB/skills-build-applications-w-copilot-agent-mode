# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Record your plan here before editing code.

- Presentation tier decision: Keep React components focused on one capability, render through React Router, and use `src/api/client.ts` for every API request. Use shared loading, success, empty, and accessible error states for each capability page.
- Logic tier decision: Keep Express route definitions small and explicit in `src/routes/api.ts`, and put validation and business behavior in `src/services/octofitService.ts`. Return deliberate 4xx HTTP responses for invalid input or missing resources rather than allowing casting or lookup errors to become 500 responses.
- Data tier decision: Define required fields and references in Mongoose schemas under `src/models`. Keep seed fixtures stable and idempotent in `src/scripts/seed.ts`, preserve unrelated application data, and reconcile demo-user team membership when a fixture moves teams.
- Activity tracking approach: Require `userId`, `teamId`, `type`, and `minutes`; validate IDs and confirm both referenced records exist before creation. Store the submitted references and activity type, derive positive points from minutes/type, and set `occurredAt` when the activity is created.
- Team management approach: Validate a non-empty team name and required mascot through Mongoose and service logic, default `members` to an empty array, and expose submitted member IDs in team list and create responses.
- Leaderboard approach: Aggregate `Activity.points` by team, sort totals in descending order, and assign a 1-based rank to each team. Include only teams with a meaningful name and total, and return a consistently ordered leaderboard.
- Workout suggestions approach: Find the seeded user by email, inspect recent activity and the user's `fitnessGoal`, and prefer workouts matching that recent activity or goal. Include a reason explaining the match and return a 404-style 4xx when the email has no user.

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
  - A failure means the Mongoose data contracts, seed fixture behavior, or idempotent data setup needs correction. This suite should pass before API implementation so route behavior has valid, linked fixtures.
- API command: `npm run test:api --prefix octofit-tracker/backend`
  - A failure means a route or service contract is incomplete: fix activity/team validation, references, leaderboard aggregation, or workout matching. Malformed IDs and unknown resources must produce 4xx responses, not 500 cast errors.
- Frontend command: `npm test --prefix octofit-tracker/frontend`
  - A failure means a capability component or its accessible state behavior is incomplete. Verify shared API usage, route-specific requests, loading/empty/error rendering, and displayed API data.
- Backend build command: `npm run build --prefix octofit-tracker/backend`
  - A failure means TypeScript types or module/build wiring in the backend does not compile. Fix the implementation without weakening strict build checks.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
  - A failure means TypeScript, React, routing, or Vite asset/build wiring does not compile or bundle. Fix the presentation implementation and shared API integration.
