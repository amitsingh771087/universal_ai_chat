# Universal AI Chat Interface

A domain-agnostic AI interface for interacting with an application's data, analytics, and business
operations using natural language — instead of navigating dashboards, filters, forms, and reports.

> "Show today's orders." · "Show revenue by city." · "Which products are low in stock?"
> "Create an order for Amit Singh for ₹5000." · "Change order ORD-2026-000102 to shipped."

The current prototype demonstrates this with an **E-Commerce Management System**, but nothing in the
AI/routing layer is hard-coded to e-commerce — the system reasons entirely from a `Project` document
in MongoDB that declares which collections, fields, functions, and workflows are available. Point it
at a different `Project` config and it becomes an HR, finance, or inventory assistant without touching
the router.

---

## 1. Problem being solved

Most internal tools force users through:

```
Dashboard → Filters → Forms → Reports → Database Screens
```

just to answer a question or make a small change. This app replaces that with a single chat window
that understands intent, resolves it against the current project's schema, executes it safely against
MongoDB, and renders the right kind of response — text, table, chart, card, or a confirmation step for
anything that mutates data.

## 2. Core features

- **Natural-language querying** of orders, customers, products, and payments
- **Analytics via real MongoDB aggregation pipelines** (revenue by city/region/month, top
  products/customers, average order value, low stock, order counts)
- **Safe mutating actions** (create order, update/cancel order) that always go through a confirmation
  step before anything is written
- **Multi-turn clarification** when required information is missing
- **Two AI modes**: an LLM provider (Gemini / OpenRouter / Ollama) or a fully offline, keyword-based
  rules engine — the app **always works even with zero AI API keys configured**
- **Project Context system** that makes the AI layer generic across domains
- **Full audit logging** of every AI-driven action
- **Chat history**, persisted per session in MongoDB
- **Demo mode** with one-click reset of seed data

## 3. Architecture

```
USER
 └─ React Chat Interface
     └─ Node.js / Express API
         └─ AI Service (provider abstraction, always falls back to rules)
             └─ Intent Router → Structured Intent (validated by a Zod schema)
                 └─ Project Context Loader (scopes allowed collections/fields/functions)
                     └─ Intent Validator
                         └─ Action Dispatcher
                             ├─ Query Service → Safe Query Builder → MongoDB
                             └─ Function/Order Service → Business Functions → MongoDB
                                 └─ Response Formatter → text | table | chart | card |
                                                          confirmation | clarification | error
```

The frontend **never** calls an AI provider directly and API keys **never** leave the backend. The AI
layer never produces a raw MongoDB query — only a structured, schema-validated intent object that the
backend's query builder translates into a whitelisted Mongo filter.

## 4. Technology stack

**Frontend:** React 19, Vite, React Router, Axios, Recharts, Tailwind CSS v4
**Backend:** Node.js, Express, Mongoose, Zod, dotenv, CORS, uuid
**Database:** MongoDB (Atlas or self-hosted)
**AI:** Gemini / OpenRouter / Ollama providers, with a deterministic rules engine as the default and
permanent fallback

## 5. Database schema

Twelve collections, all with business-facing IDs (`ORD-2026-000102`) generated atomically via a
`Counter` collection, layered on top of MongoDB `_id`:

| Collection | Business ID prefix | Notes |
|---|---|---|
| users | USR | roles: super_admin/admin/manager/analyst/user |
| projects | PRJ | the "universality" config — collections/fields/functions/workflows |
| customers | CUS | region, address, lifetime stats |
| categories | CAT | hierarchical via `parentCategory` |
| products | PRD | pricing, tax, inventory summary, text search index |
| inventory | INV | per-warehouse stock, unique on `productId + warehouseId` |
| warehouses | WAR | |
| orders | ORD | items, pricing, enforced status-transition map |
| payments | PAY | method, gateway, status |
| chat_sessions | — | full message history + in-progress clarification/confirmation state |
| custom_functions | FN | declarative function catalog surfaced to the AI |
| workflows | WF | multi-step, function-referencing |
| audit_logs | AUD | every AI-driven action, success or failure |

Most schemas carry `createdBy`, `updatedBy`, `isDeleted` (soft delete), and `version`, plus Mongoose
`timestamps`. Indexes are declared per the access patterns in `models/*.js` (e.g. `customerId +
createdAt`, `orderStatus + createdAt` on Order).

## 6. AI architecture & intent system

```
server/src/ai/
  providers/   geminiProvider.js · openRouterProvider.js · ollamaProvider.js · rulesProvider.js
  prompts/     systemPrompt.js
  schemas/     intentSchema.js   (Zod — the ONLY shape any provider is allowed to return)
```

`aiService.getStructuredIntent()` tries the configured provider, validates its JSON output against
`intentSchema`, and **transparently falls back to the rules engine** if the provider is unset,
unreachable, or returns something invalid. The rules engine (`rulesProvider.js`) is a fully
self-contained, keyword/regex-based intent extractor — no network call, no API key — and is what the
app runs on by default (`AI_PROVIDER=rules`).

Supported intents: `query_data`, `analytics`, `create_record`, `update_record`, `delete_record`,
`run_function`, `run_workflow`, `help`, `clarification`, `unknown`.

## 7. Safety model

- The AI/rules layer only ever returns a structured intent object — never a query string, never a raw
  Mongo operator.
- `contextLoader.js` loads only the active project's declared collections/fields/functions.
- `queryBuilder.js` is the only place a Mongo filter is constructed, and only recognized, whitelisted
  fields per entity are translated — anything else is silently ignored.
- Mutating actions (`create_record`, `update_record`) always return a `confirmation` response first;
  execution only happens after the user replies "confirm".
- Every executed action is written to `audit_logs`, success or failure, with execution time.
- Order status changes are validated against an explicit transition map (`ORDER_STATUS_TRANSITIONS`).

## 8. API reference

```
GET    /api/health

POST   /api/chat                       { message, sessionId?, projectId }
GET    /api/chat/sessions
GET    /api/chat/sessions/:sessionId
DELETE /api/chat/sessions/:sessionId

GET|POST    /api/customers            GET|PUT|DELETE /api/customers/:id
GET|POST    /api/products             GET|PUT|DELETE /api/products/:id
GET|POST    /api/categories                            /api/categories/:id
GET|POST    /api/orders               GET|PUT|DELETE /api/orders/:id
GET         /api/payments             GET /api/payments/:id
GET         /api/inventory            PUT /api/inventory/:id

GET /api/analytics/dashboard | revenue | revenue-by-city | revenue-by-region |
    revenue-by-month | orders-by-status | orders-by-city | top-products |
    top-customers | average-order-value | low-stock | payment-summary

GET /api/projects
GET /api/projects/:id/context

POST /api/demo/reset      (only when DEMO_MODE=true)
```

## 9. Frontend structure

```
client/src/
  components/
    Chat/       ChatWindow, ChatMessage, ChatInput, TypingIndicator, SuggestedPrompts, ChatHistory
    Tables/     DataTable (sort, search, pagination)
    Charts/     ChartRenderer (bar/line/pie via Recharts)
    Cards/      MetricCard
    Confirmation/ ConfirmationDialog
    Project/    ProjectContext, FunctionList, WorkflowList
    Layout/     Sidebar, Header, Loading, ErrorState
  pages/        ChatPage, DashboardPage, ProjectPage, SettingsPage
  services/     api.js, chatService.js, projectService.js, analyticsService.js
```

## 10. Backend structure

```
server/src/
  config/db.js
  models/            User, Project, Customer, Category, Product, Inventory, Warehouse,
                      Order, Payment, ChatSession, CustomFunction, Workflow, AuditLog, Counter
  ai/                providers/, prompts/, schemas/
  services/          aiService, contextLoader, queryBuilder, analyticsService,
                      orderService, actionDispatcher, responseFormatter, auditService, chatService
  routes/            chat, customer, category, product, order, payment, inventory,
                      analytics, project, demo
  middleware/         errorHandler, validation, security
  seed/               seedDatabase.js
  utils/              idGenerator, schemaPlugins, crudFactory
  app.js · server.js
```

---

## Setup

### Prerequisites
- Node.js 18+
- A MongoDB connection string (MongoDB Atlas free tier works fine)

### 1. Install dependencies

```bash
npm run install:all
# or manually:
cd server && npm install
cd ../client && npm install
```

### 2. Configure environment variables

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Edit `server/.env` and set `MONGODB_URI`. Everything else has a working default — in particular
`AI_PROVIDER=rules` requires no API key at all.

| Variable | Purpose |
|---|---|
| `PORT` | API port (default 5000) |
| `MONGODB_URI` | Your MongoDB connection string |
| `AI_PROVIDER` | `rules` \| `gemini` \| `openrouter` \| `ollama` |
| `GEMINI_API_KEY` | Only needed if `AI_PROVIDER=gemini` |
| `OPENROUTER_API_KEY` | Only needed if `AI_PROVIDER=openrouter` |
| `OLLAMA_URL` | Only needed if `AI_PROVIDER=ollama` (defaults to `http://localhost:11434`) |
| `CLIENT_URL` | Used for CORS (default `http://localhost:5173`) |
| `DEMO_MODE` | Enables `POST /api/demo/reset` |

### 3. Seed the database

```bash
cd server
npm run seed
```

This creates the `Project` config (collections/fields/functions/workflows), ~25 products, 5
warehouses, 100 customers (including a guaranteed "Amit Singh" so the demo scripts always resolve),
200 orders/payments skewed toward "today," 10 chat sessions, and 50+ audit log entries. It also
guarantees `ORD-2026-000102` exists so the status-update demo query always works.

### 4. Run

```bash
# from the repo root, runs both frontend and backend:
npm run dev

# or separately:
cd server && npm run dev     # http://localhost:5000
cd client && npm run dev     # http://localhost:5173
```

### 5. Try the demo queries

Open `http://localhost:5173` and try any of the 15 required demo queries listed below, or click one
of the suggested prompts on the empty chat state.

---

## AI provider setup (optional)

By default the app runs entirely on the rules engine — no setup required. To enable an LLM:

- **Gemini**: set `AI_PROVIDER=gemini` and `GEMINI_API_KEY` in `server/.env`.
- **OpenRouter** (has free-tier models): set `AI_PROVIDER=openrouter` and `OPENROUTER_API_KEY`.
- **Ollama** (fully local): install Ollama, `ollama pull llama3.1`, set `AI_PROVIDER=ollama`.

If the configured provider is unreachable, misconfigured, or returns something that doesn't validate
against the intent schema, the app automatically falls back to the rules engine for that request —
nothing breaks.

## Demo mode

With `DEMO_MODE=true` (the default), a **Reset demo data** button in the header calls
`POST /api/demo/reset`, which re-runs the seed script. Use this to reset state between presentation
runs.

## Supported natural-language queries

```
Show today's orders.
Show revenue by city.
Show monthly revenue.
Show the top 5 products.
Which products are low in stock?
Show orders from Mumbai.
Show cancelled orders.
How many orders did we receive this month?
Create an order for Amit Singh for ₹5000.
Change order ORD-2026-000102 to shipped.
Cancel order ORD-2026-000105.
Who are our top customers?
Show revenue in Mumbai this month.
Find products under ₹2000.
Show failed payments.
```

All 15 were verified to route to the correct intent and response type through the rules engine
(`AI_PROVIDER=rules`) with no AI API key configured.

## Testing performed

- Every backend `.js` file syntax-checked with `node --check`.
- The rules engine was exercised directly (no server, no DB) against all 15 required demo queries and
  confirmed to produce a schema-valid, correctly-typed intent for each.
- The multi-turn clarification loop ("Create an order." → "Which customer...?" → "Amit Singh" →
  confirmation-ready intent) was exercised directly and confirmed correct.
- The frontend was built with `vite build` with zero errors; custom Tailwind v4 design tokens were
  confirmed present in the compiled CSS.

**Known limitation:** this was built and validated in a sandboxed environment with no MongoDB server
available and no network path to MongoDB Atlas, so the end-to-end flow (seed → chat → MongoDB write →
UI render) has not been exercised against a live database by the author. Please run `npm run seed`
and click through the demo flow in section "Try the demo queries" above as your first step — if
anything doesn't line up against a live cluster, the most likely spots are field-name mismatches
between `queryBuilder.js`'s hand-written filters and the seeded document shape, since those were
written correctly but not executed.

## Future scope

- RAG module for unstructured content (policies, manuals, FAQs) alongside the structured MongoDB path
- Additional project domains (HR, finance, inventory) as alternate `Project` configs
- Role-based permission checks in `actionDispatcher.js` beyond the current demo-user model
- Streaming responses from LLM providers
- MongoDB transactions extended to more mutating flows beyond order creation
