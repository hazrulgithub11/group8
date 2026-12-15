# Quote and Buy API

Use `http://localhost:3000` while running Next.js locally. Requests with a JSON body use `Content-Type: application/json`. Keep cookies between requests. Customer and underwriter sessions use separate cookies.

## Customer accounts

| Request | What it does |
| --- | --- |
| `POST /api/auth/register` | Accepts `{ "email": "...", "password": "..." }`, creates a customer and signs them in. Returns `{ "user": { "id": "...", "email": "..." } }` with HTTP 201. A duplicate email returns 409. |
| `POST /api/auth/login` | Accepts the same JSON fields and returns `{ "user": { "id": "...", "email": "..." } }`. Invalid credentials return 401. |
| `GET /api/auth/session` | Returns the signed-in customer or `{ "user": null }`. |
| `DELETE /api/auth/session` | Revokes the customer session and returns `{ "user": null }`. |

Registration accepts passwords from 15 to 128 characters and normalizes email addresses to lowercase. Signing in or registering moves quotes from the current guest browser to the customer account. The customer cookie lasts seven days. These endpoints are for the local demo and do not implement email verification, password reset, or rate limiting.

## Customer

| Request | What it does |
| --- | --- |
| `POST /api/quotes` | Validates and prices the questionnaire, saves a quote, and returns it with HTTP 201. A new browser gets a guest session cookie. |
| `GET /api/quotes` | Lists quotes owned by the current customer or guest, newest first. Returns an empty array for a new guest. |
| `GET /api/quotes/{id}` | Returns one owned quote, including the underwriter decision and note when available. Missing and other customers' quotes return 404. |
| `POST /api/quotes/{id}/review` | Submits a referred quote to agent intake. Repeating the request preserves its original submission time. Returns 409 for an owned quote that cannot be referred. |
| `POST /api/quotes/{id}/buy` | Records a purchase for a quoted, approved, or counter-offered case and returns the quote as `BOUGHT`. Repeated requests return the existing purchase. A pending or declined quote returns 409. |

Example questionnaire body:

```json
{"buildingType":"WOOD","staffCount":3,"hasFryer":true,"annualRevenue":200000}
```

`cafeName` is optional. Responses include a short `reference` such as `Q-1100`.

## Agent intake and handoff

| Request | Access | What it does |
| --- | --- | --- |
| `POST /api/agent/session` | Agent credentials | Accepts `{"email":"agent@example.test","password":"…"}` and creates a separate agent session. |
| `GET /api/agent/session` / `DELETE /api/agent/session` | Agent session | Reads the current agent identity or signs out and revokes the session. |
| `GET /api/agent/intake` | Admin | Lists submitted referrals that have yet to be forwarded, including any existing assignment. |
| `GET /api/agent/users` | Admin | Lists agent IDs and emails for case assignment. |
| `POST /api/quotes/{id}/assignment` | Admin | Assigns or reassigns a submitted referral with `{"agentId":"<UUID>"}`. Sending the same agent ID again keeps the original assignment time. |
| `GET /api/agent/cases` | Agent | Lists the signed-in agent's pending assignments. |
| `GET /api/agent/cases?view=outgoing` | Agent | Lists the signed-in agent's forwarded assignments, newest handoff first. |
| `GET /api/agent/cases/{id}` | Assigned agent | Reads the case, questionnaire, estimate, and referral reasons. It remains accessible to that agent after forwarding. |
| `POST /api/agent/cases/{id}/forward` | Assigned agent | Sends the case to underwriting with `{"note":"Fryer protection confirmed."}`. The note is required and visible to staff. |

Staff records include `assignedAgentId`, `agentAssignedAt`, `agentNote`, and `forwardedAt` where applicable. Agent case responses include a `client` object with an ID and an email when the customer has one. Guest placeholder addresses are omitted. Customers can see when their case was forwarded. The internal agent note stays within the staff endpoints. A wrong role returns 403. An agent accessing another agent's case gets 404. Reassigning or forwarding a case after handoff returns 409.

## Underwriter

| Request | What it does |
| --- | --- |
| `POST /api/underwriter/session` | Accepts `{"email":"underwriter@example.test","password":"…"}`, verifies the configured credentials and PostgreSQL `ADMIN` role, then returns `{"status":"signed-in"}` and sets an eight-hour session cookie. Invalid credentials return 401. Missing local configuration returns 503. |
| `DELETE /api/underwriter/session` | Revokes the session and returns `{"status":"signed-out"}`. |
| `GET /api/quotes?status=REFERRED` | Lists pending referrals forwarded by agents, in handoff order. |
| `GET /api/quotes/{id}?view=underwriter` | Returns a forwarded referral, including its questionnaire, indicative price, pricing factors, referral reasons, staff note, and any recorded decision. Decided cases remain available by ID. |
| `POST /api/quotes/{id}/decision` | Approves, declines, or counter-offers on a forwarded referral and returns the updated quote. |

Queue, referral detail, and decision requests return 403 without an active admin session. An invalid or missing referral returns 404. An unforwarded case returns 404 on underwriter detail and 409 on a decision if the case was already submitted by the customer. A second decision on the same referral returns 409.

Examples for the decision body:

```json
{"action":"APPROVED","note":"Approved at the indicative price."}
```

```json
{"action":"DECLINED","note":"The fryer setup falls outside our cover."}
```

```json
{"action":"COUNTER_OFFERED","price":1650,"note":"Revised annual price for this risk."}
```

Every decision needs a note. A counter-offer also needs a positive RM amount with up to two decimal places. Approval uses the indicative price. The quote retains that original price in `price`; `underwriterPrice` contains the approved, counter-offered, or purchased amount when applicable.

Successful quote requests return the saved quote directly. Common fields include `id`, `status`, `input`, `price`, `factors`, and `referReasons`. Review fields include `reviewRequestedAt`, `reviewedAt`, `reviewDecision`, and `underwriterNote` when present. Invalid bodies return 400 with an `error` message and, for field validation errors, an `issues` array. A missing JSON content type on body-bearing endpoints returns 415.

## Case chat

| Request | What it does |
| --- | --- |
| `GET /api/case-chat/{id}?as=UNDERWRITER` or `?as=AGENT` | Returns the conversation about a forwarded case, oldest first. |
| `POST /api/case-chat/{id}?as=…` | Accepts `{"text":"…"}`, saves the message and returns the conversation. |

The matching staff session is required. An agent can only open chats for their own cases.

## Health

`GET /api/health/database` returns `{"status":"ready"}` when the app can query the quote table, or `{"status":"unavailable"}` with HTTP 503.
