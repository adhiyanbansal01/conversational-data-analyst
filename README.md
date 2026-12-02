# Conversational Data Analyst

A full-stack banking analytics demo. Users ask natural-language questions; a TypeScript API maps supported questions to pre-reviewed SQL queries, executes them against SQLite, and returns structured results for tables and charts.

## Stack
- React + TypeScript + Vite
- Node.js + Express + TypeScript
- SQLite via better-sqlite3
- Recharts
- Zod request validation, Helmet, CORS
- Vitest automated tests

## Quick start
Requirements: Node.js 20+ and npm.

```bash
npm install
cp .env.example .env
npm run db:seed
npm run dev
```

Open http://localhost:5173. API health: http://localhost:4000/api/health.

Run tests: `npm test`
Production build: `npm run build`

## Example questions
- Show monthly onboarding applications by customer segment
- Show monthly onboarding applications for SME
- Which branches have the highest rejection rate?
- Compare retail and SME onboarding volumes
- Show the top five customers by transaction value

The sample data spans 2025 and is synthetic.

## Architecture
1. React collects a question and calls `POST /api/chat`.
2. Express validates the request using Zod.
3. `detectIntent` maps question text to a finite set of supported intents.
4. `queryRegistry` selects a fixed, reviewed SQL statement. A segment filter is a bound parameter.
5. SQLite executes the query and the API returns `{ success, data }`.
6. React renders the summary, KPI, chart and table.

## Safety and security choices
- No unrestricted model-generated SQL is executed.
- Query templates are selected from an allowlisted registry.
- User-controlled filter values are parameterized.
- Request body size and question length are limited.
- Helmet adds common security headers; CORS is restricted to the configured frontend origin.
- SQLite foreign keys are enabled.
- Errors return structured, non-sensitive messages; unexpected errors are logged server-side.

## Assumptions
- This is a screening-session prototype, not a production banking system.
- The AI layer is deterministic/mock intent detection to avoid API-key dependency and make the demo reproducible.
- Supported question patterns are intentionally limited to four analytics intents.
- All records are synthetic and should not be treated as real customer data.

## Known limitations
- Natural-language coverage is keyword-based and does not handle arbitrary paraphrases.
- Only four query families are implemented.
- No authentication, role-based access control, audit trail, pagination or multi-tenant isolation.
- SQLite is suitable for a local demo; production workloads should use a managed relational database.
- Clipboard access requires a secure browser context or localhost.

## Productionisation
- Replace keyword intent detection with an LLM structured-output/function-calling layer that returns a strict intent and validated parameters, never raw executable SQL.
- Add a semantic catalogue describing approved metrics, dimensions, joins and business definitions.
- Enforce a server-side query registry, parameter binding, read-only database credentials, statement timeouts, row limits and query cost controls.
- Add authentication (OIDC), RBAC, tenant isolation, PII masking, secrets management and audit logging.
- Use PostgreSQL or SQL Server with migrations, backups, monitoring and connection pooling.
- Add integration/e2e tests, CI checks, dependency scanning and deployment via containers.
- Add observability (structured logs, traces, metrics), rate limiting and alerting.

## Automated tests
`backend/src/analytics/intent.test.ts` verifies recognition of a supported SME monthly-onboarding request and safe fallback for an unsupported question.

## AI tool disclosure
Complete this section honestly before submission:
- Tools used: [fill in]
- AI-assisted work: [fill in]
- Decisions personally made: [fill in]
