# Events API

Minimal Express + mongodb driver API for managing events developed for the assignment of DeepThought CultureTech Ventures Private Limited.

Quick start

1. Copy and edit env: `cp .env.example .env` (set MONGODB_URI, DB_NAME, PORT)
2. Install deps: `npm install`
3. Start MongoDB (local or docker). If using docker, publish port 27017: `docker run -d -p 27017:27017 --name mongo-local mongo:6`
4. Seed sample data (optional): `npm run seed -- 20`
5. Run server: `npm start` (or `npm run dev` for nodemon)

Run tests

 - Place test images (optional) in `scripts/images/test1.jpg` ... `test10.jpg`.
 - Run: `npm test` (uses jest + supertest).

API (base: `/api/v3/app`)

 - GET  `/events?id=:id` — get event by _id
 - GET  `/events?type=latest&moderator=moderator&category=category&sub_category=subcategory&rigor_rank=rigorrank&limit=5&page=1` — get events (filtered & paginated)
 - POST `/events` — create event (multipart/form-data; files field name: `files`)
 - PUT  `/events/:id` — update event (multipart/form-data allowed)
 - DELETE `/events/:id` — delete event

Notes

- Uses MongoDB official driver (no Mongoose). Documents are schema-free; `_id` is the unique id.
- Uploaded files are saved to `uploads/` and served at `/uploads/<filename>`.
- Tests start the server programmatically; ensure MongoDB in `.env` is reachable. Consider using a separate test DB name (e.g. `events_test`).
