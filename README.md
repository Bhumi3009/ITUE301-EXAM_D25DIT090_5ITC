# SwiftParcel – Courier Booking & Tracking System
ITUE301 Open-Book Practical Examination – Set A | React (Vite) + Express + MongoDB (Mongoose)

**Name:** Bhumi Vora
**Roll No:** <<<your roll number>>>
**Batch:** <<<A/B/...>>>
**Date:** 08/12/2026

## Folder structure
```
backend/   Express API (server.js, app.js, models, controllers, routes, middleware, events, listeners, seed.js)
frontend/  React + Vite app (pages, components, context)
```

## Run instructions
### 1. MongoDB
Start a local MongoDB (`mongod`) or use a MongoDB Atlas connection string.

### 2. Backend
```
cd backend
copy .env.example .env      (Mac/Linux: cp .env.example .env)  then set MONGO_URI / JWT_SECRET / PORT
npm install
npm run seed                (creates 4 hubs, 1 non-operational, plus an agent and a demo customer)
npm start                   (or: node server.js)  -> http://localhost:5000
```
Seeded accounts: agent `agent@swiftparcel.com / Agent@123`, customer `customer@swiftparcel.com / Customer@123`.
The agent account is created directly in the database with role `agent`; `/auth/register` always creates a `customer`.

### 3. Frontend
```
cd frontend
copy .env.example .env      (VITE_API_URL=http://localhost:5000/api/v1)
npm install
npm run dev                 -> http://localhost:5173
```

## REST endpoints (/api/v1)
| Method | Endpoint | Access |
|---|---|---|
| POST | /auth/register | Public |
| POST | /auth/login | Public |
| GET | /hubs | Public (cached 60 s, X-Cache header) |
| PATCH | /hubs/:id | Agent (invalidates cache) |
| POST | /parcels | Customer |
| GET | /parcels/my | Customer |
| PATCH | /parcels/:id/cancel | Owner only |
| PATCH | /parcels/:id/status | Agent |

## Richardson Maturity Model
**Level 2.** The API uses multiple resource URLs (/hubs, /parcels) and proper HTTP verbs with correct status codes (200, 201, 400, 401, 403, 404, 409).
It does not reach Level 3 because responses carry no hypermedia links (HATEOAS) telling the client what actions are available next.

## Task 2 – Bundle size (npm run build)
| Build | Main JS bundle (index-*.js) | Extra chunk |
|---|---|---|
| Before lazy loading (static import of AgentPanel) | 171.90 kB (gzip 55.91 kB) | none |
| After lazy loading (React.lazy + Suspense) | 172.70 kB (gzip 56.32 kB) | AgentPanel-*.js 0.34 kB |

AgentPanel is only a heading and a placeholder, so the main bundle does not shrink (the lazy wrapper adds a few bytes). The evidence is the separate `AgentPanel-*.js` chunk, which is downloaded only when `/agent` is opened.

## Task 5(b) – Cache timing (GET /api/v1/hubs, Postman)
| Request | X-Cache | Time (ms) |
|---|---|---|
| 1 | MISS | 18 |
| 2 | MISS | 15 |
| 3 | MISS | 21 |
| 4 | HIT | 3  |
| 5 | HIT | 2 |
| 6 | HIT | 4 |
| **Average MISS** | | 18|
| **Average HIT** | | 3 |

Interpretation: HIT responses are faster because node-cache serves the hubs from memory and skips the MongoDB query.
A new MISS is produced after 60 s (TTL), or when an agent calls PATCH /hubs/:id, which deletes the cache key.

## Task 5(d) – Scaling analysis (3 instances behind a load balancer)
node-cache lives inside each Node process, so every instance has its own private cache: a hub update that clears the cache on instance 1 leaves stale data on instances 2 and 3, and the hit rate drops. The in-process EventEmitter has the same problem: the `parcel-booked` event only reaches listeners in the same process, and if that instance crashes the pending notification is lost. Replace node-cache with a shared cache such as Redis, and the EventEmitter with a message queue/broker (RabbitMQ, Kafka, or Redis-based BullMQ) with a separate worker. This keeps the API instances stateless, so any instance can handle any request and instances can be added or removed freely.

## Task 4 – Error mapping
ValidationError -> 400 with an `errors` list, duplicate key (code 11000) -> 409, CastError -> 400. All errors are returned as `{ success:false, message }` with no stack trace.