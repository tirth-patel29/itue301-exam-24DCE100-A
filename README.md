# SwiftParcel: Courier Booking & Tracking System

## Run Instructions
### MongoDB setup
1. Start local MongoDB (`mongodb://127.0.0.1:27017`) or use a MongoDB Atlas connection string.
2. Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI`, `JWT_SECRET`, and `PORT`.
3. Seed initial hubs and the agent account:
   ```bash
   cd backend
   npm run seed
   ```

### Backend
```bash
cd backend
npm install
npm start     # or node server.js
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Richardson Maturity Model
Level: **[STUDENT TO CONFIRM, expected Level 2]**
Justification (2 lines): Resources are addressed by nouns (`/parcels`, `/hubs`) and HTTP verbs plus status codes are used correctly (`GET`/`POST`/`PATCH`, `200`/`201`/`400`/`401`/`403`/`404`/`409`). There are no hypermedia links in responses, so Level 3 (HATEOAS) is not reached.

## Bundle Size (Task 2)
| Version | Main JS bundle size |
|---------|---------------------|
| Before lazy loading | [STUDENT TO FILL] |
| After lazy loading  | [STUDENT TO FILL] |

## Cache Timing: GET /api/v1/hubs (Task 5b)
| Request | X-Cache | Time (ms) |
|---------|---------|-----------|
| 1 | MISS | 3458 |
| 2 | MISS | 484 |
| 3 | MISS | 480 |
| 1 | HIT  | 295 |
| 2 | HIT  | 296 |
| 3 | HIT  | 311 |
| **Average MISS** | | 1474 |
| **Average HIT**  | | 301 |

Interpretation (one sentence): Cache HIT responses averaged 301 ms compared to 1474 ms for MISS responses because `node-cache` serves the hub list directly from in-process memory instead of querying MongoDB Atlas.

## Scaling Analysis (Task 5d)
With 3 instances behind a load balancer, `node-cache` lives in each process's own memory, so each instance has its own copy. A hub update on instance A invalidates only A's cache while B and C keep serving stale data until the TTL expires. Replace it with a shared external cache such as Redis. The in-process `EventEmitter` has the same problem: events fire only inside the instance that handled the request, and are lost if that instance crashes. Replace it with a message broker or queue (RabbitMQ, Kafka, or Redis-based BullMQ) with separate worker consumers. Both fixes support stateless service design, where any instance can serve any request and shared state lives outside the app process.
