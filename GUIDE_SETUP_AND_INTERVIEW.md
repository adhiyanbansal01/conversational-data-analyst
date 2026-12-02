# Candidate guide: setup, demo and interview walkthrough

## 1. Before you start
Install Node.js 20 LTS or newer. Check:
```bash
node -v
npm -v
```
Use a terminal in the project root. On macOS, Terminal is fine; VS Code's integrated terminal is convenient.

## 2. Install and run, step by step
1. Extract `conversational-data-analyst.zip`.
2. Open the extracted `conversational-data-analyst` folder in VS Code.
3. Open Terminal → New Terminal.
4. Install dependencies:
   ```bash
   npm install
   ```
5. Create your local environment file:
   ```bash
   cp .env.example .env
   ```
   Windows PowerShell alternative: `Copy-Item .env.example .env`
6. Create and seed the database:
   ```bash
   npm run db:seed
   ```
   This creates `backend/data/banking.sqlite` and inserts synthetic branches, customers, applications and transactions.
7. Start frontend and backend:
   ```bash
   npm run dev
   ```
8. Open `http://localhost:5173`.
9. Confirm the top-right indicator says **API connected**.
10. Try each of the four sample prompts.

To stop: press `Control + C` in the terminal.

## 3. Verify tests and production build
In another terminal:
```bash
npm test
npm run build
```
`npm test` runs the intent unit tests. `npm run build` compiles backend TypeScript and builds the React app.

## 4. Demo script for the interviewer (5–7 minutes)
1. Start by describing the problem: business users need answers from structured banking data without writing SQL.
2. Show the chat UI and the API-connected status.
3. Ask: "Which branches have the highest rejection rate?"
   - Explain that the backend joins applications → customers → branches.
   - Rejection rate = rejected applications / all applications × 100.
4. Ask: "Show monthly onboarding applications for SME."
   - Explain month grouping and the bound segment parameter.
   - Point out the line chart and tabular result.
5. Ask: "Compare retail and SME onboarding volumes."
   - Explain the aggregation by customer segment.
6. Ask: "Show the top five customers by transaction value."
   - Explain SUM(amount), GROUP BY customer and ORDER BY descending with LIMIT 5.
7. Ask an unsupported question such as "What is the weather today?"
   - Show the friendly, controlled response (HTTP 422).
8. Copy a result and explain the copy output includes title, summary, columns and rows.
9. Finish by opening the test and README.

## 5. Explain the request lifecycle
**Frontend:** `frontend/src/App.tsx` stores chat messages, handles loading/errors and renders the chart/table. `api.ts` isolates HTTP communication. `ResultView` chooses a Recharts line or bar chart based on the API response.

**API:** `backend/src/app.ts` configures Helmet, CORS, JSON parsing, health endpoint and routes. `routes/chat.ts` validates the body using Zod and maps errors to HTTP statuses.

**Intent layer:** `analytics/intent.ts` maps a question to one of four typed intent variants. Unsupported questions return an explicit unsupported intent.

**Query layer:** `analytics/queryRegistry.ts` contains the approved SQL templates. It is the boundary between natural language and database access. For the SME/Retail filter, the segment is passed as a bound parameter rather than concatenated into SQL.

**Database:** `db/schema.sql` defines four related tables and indexes. `db/seed.ts` creates reproducible synthetic sample data.

## 6. How to explain each SQL calculation
- Monthly onboarding: `substr(application_date, 1, 7)` produces YYYY-MM; `COUNT(*)` counts applications; `GROUP BY` aggregates by month.
- Branch rejection rate: `SUM(CASE WHEN status='Rejected' THEN 1 ELSE 0 END) / COUNT(*) * 100`. The join follows application.customer_id → customer.branch_id → branch.id.
- Retail vs SME: left join retains customers even if they have no applications; filter restricts the segments; count counts application IDs.
- Top customers: sum transaction amount per customer, sort descending, limit to five.

## 7. Likely interview questions and suggested answers

**Q: Is this using a real LLM?**  
A: The current version uses a deterministic intent parser so the assessment runs without external credentials and gives reproducible results. The architecture isolates intent detection from query execution, so an LLM can be added to produce a typed intent with validated parameters.

**Q: Why not let the LLM generate SQL and execute it?**  
A: Model output is untrusted. It could contain destructive statements, access unauthorized tables or produce expensive queries. I use an allowlisted query registry, parameterized values, bounded input and fixed query shapes. For production I would add read-only credentials, query timeouts, row limits and authorization checks.

**Q: How do you prevent SQL injection?**  
A: User-supplied segment values are bound parameters. The SQL structure is fixed in code and the user cannot submit a table name, column name or SQL fragment.

**Q: How is rejection rate calculated?**  
A: Rejected application count divided by total application count for each branch, multiplied by 100. I use CASE inside SUM to count only rejected rows.

**Q: Why SQLite?**  
A: It is zero-configuration and appropriate for a small local prototype. For production concurrency, scale, governance and operational controls, I would use PostgreSQL or SQL Server.

**Q: What does TypeScript add?**  
A: It gives compile-time contracts for intent variants, API result shapes and component props. Discriminated unions make unsupported and supported intent cases explicit.

**Q: What is the role of Zod?**  
A: It validates untrusted request data at runtime. TypeScript alone does not validate JSON received over HTTP.

**Q: What would you test?**  
A: Intent classification unit tests, API validation and error-path integration tests, query-result tests against a temporary seeded database, and frontend end-to-end tests for the question-to-chart flow.

**Q: What are the current limitations?**  
A: Intent matching covers four question patterns, the database is synthetic, and there is no authentication or authorization. These are explicit prototype boundaries rather than hidden assumptions.

**Q: How would you productionise it?**  
A: Use an LLM with structured output to select from a semantic metric catalogue; enforce authorization and a query allowlist; use read-only DB access, parameter binding, query limits, audit logs, PII controls, monitoring, CI/CD and a managed relational database.

**Q: How do you handle technical errors?**  
A: Validation errors return 400, unsupported analytics questions return 422, unknown routes return 404, and unexpected failures return a generic 500 response while the server logs diagnostic details.

## 8. Important honesty note about the AI tool requirement
The README includes an AI-tool disclosure section. Fill it in accurately based on the tools you actually used. Be prepared to identify which code was AI-assisted and which design decisions you understand and can defend. Do not claim that a live LLM is integrated; this version deliberately uses mocked intent detection.

## 9. Suggested improvements if time remains
- Add an API integration test using Supertest and a temporary database.
- Add a second chart series for segment comparison.
- Add date-range filters and pagination.
- Add a semantic metric catalogue and structured LLM function-calling adapter.
- Add a Docker Compose setup for repeatable local onboarding.
