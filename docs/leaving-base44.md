# Leaving Base44: a contingency plan

Not planned work. This records what depends on the platform and what a move to Postgres (for example Supabase) would involve, in case pricing, limits or reliability ever make it necessary.

## What depends on Base44

| Area | Where | Replacement | Difficulty |
|---|---|---|---|
| Data | `base44.entities.*` across pages and components; schemas in `base44/entities` | Postgres tables | Low: flat rows, no joins |
| Access rules | `rls` in each schema | Postgres row-level security | Low: two patterns, owner-only and signed-in |
| Sign-in | `AuthContext.jsx`, login pages, `authMfa*.js` | Supabase Auth | **High**: sessions, Google, MFA, password reset |
| AI | `InvokeLLM`, 3 calls | An LLM API behind a server function | Medium: the key must stay on the server |
| Files | `UploadFile`, 1 call | Object storage | Low, plus copying existing photos |
| Functions | `logSteps`, `weeklyDigest`, `widgetSummary` | Edge functions (also Deno) | Medium: the service-role calls change |
| Hosting | `/api` proxy in `vercel.json` | Removed | Low |

## Why it is feasible

Every call goes through one object exported from `src/api/base44Client.js`. The public demo already swaps it for an in-memory client (`src/api/demoClient.js`) with the same methods. A Postgres adapter would be a third implementation of that interface, so most screens would not change.

## Order of work

1. **Export** every entity to JSON and record row counts per entity and owner.
2. **Create tables** from the schemas. Keep `id` and `created_date`; map each owner to the new user id.
3. **Add access rules before loading data**, and test them with an anonymous request and with a second account.
4. **Write the adapter** (`list`, `filter`, `create`, `update`, `delete`, `bulkCreate`) and run the app against a copy of the data.
5. **Move sign-in.** Passwords cannot be assumed exportable, so each user resets theirs once.
6. **Move functions and secrets**, then update the iOS Shortcut and the widget script, which call function URLs directly.
7. **Switch over** in one sitting: freeze writes, final export, compare counts, deploy. Keep Base44 read-only for a month as the way back.

## When to reconsider

- Price or limits change in a way that affects daily use.
- An outage or a breaking change loses data or blocks logging for more than a day.
- A feature needs real relational queries or transactions.

## Worth doing even without a move

Take a periodic export of all entities. It protects the data today and is step 1 of this plan.
