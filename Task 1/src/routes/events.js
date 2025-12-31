const express = require("express");
const multer = require("multer");
const path = require("path");
const { ObjectId } = require("mongodb");
const { getCollection } = require("../lib/db");

const router = express.Router();

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const name = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, name);
  },
});

const upload = multer({ storage });

// GET /events?id=:event_id or /events?type=latest&limit=5&page=1
router.get("/", async (req, res) => {
  const eventsCol = getCollection("events");
  const { id, type, limit = 10, page = 1 } = req.query;

  if (id) {
    const _id = ObjectId.isValid(id) ? new ObjectId(id) : null;
    if (!_id) return res.status(400).json({ error: "Invalid id" });
    const doc = await eventsCol.findOne({ _id });
    if (!doc) return res.status(404).json({ error: "Event not found" });
    return res.json(doc);
  }

  if (type || moderator || category || sub_category || rigor_rank) {
    const lim = Math.min(100, parseInt(limit, 10) || 10);
    const pg = Math.max(1, parseInt(page, 10) || 1);
    const skip = (pg - 1) * lim;
    const cursor = eventsCol.find({ type, moderator, category, sub_category, rigor_rank }).skip(skip).limit(lim);
    const results = await cursor.toArray();
    return res.json({ page: pg, limit: lim, results });
  }

  // default: return all (paginated)
  const lim = Math.min(100, parseInt(limit, 10) || 10);
  const pg = Math.max(1, parseInt(page, 10) || 1);
  const skip = (pg - 1) * lim;
  const cursor = eventsCol.find().skip(skip).limit(lim);
  const results = await cursor.toArray();
  res.json({ page: pg, limit: lim, results });
});

// POST /events
router.post("/", upload.array("files"), async (req, res) => {
  const eventsCol = getCollection("events");
  const body = req.body || {};

  // build document following the data model but accept arbitrary fields
  const doc = Object.assign({}, body);
  doc.type = "event";

  // convert numeric fields if present
  if (doc.uid) doc.uid = parseInt(doc.uid, 10);
  if (doc.rigor_rank) doc.rigor_rank = parseInt(doc.rigor_rank, 10);
  if (doc.schedule) doc.schedule = new Date(doc.schedule);

  // handle files
  if (req.files && req.files.length) {
    doc.files = req.files.map((f) => ({
      fieldname: f.fieldname,
      originalname: f.originalname,
      mimetype: f.mimetype,
      size: f.size,
      url: `/uploads/${f.filename}`,
    }));
  }

  // ensure attendees is array if provided as JSON string
  if (typeof doc.attendees === "string") {
    try {
      doc.attendees = JSON.parse(doc.attendees);
    } catch (e) {
      doc.attendees = doc.attendees
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }

  const result = await eventsCol.insertOne(doc);
  res.status(201).json({ id: result.insertedId });
});

// PUT /events/:id
router.put("/:id", upload.array("files"), async (req, res) => {
  const { id } = req.params;
  const eventsCol = getCollection("events");
  const _id = ObjectId.isValid(id) ? new ObjectId(id) : null;
  if (!_id) return res.status(400).json({ error: "Invalid id" });

  const body = req.body || {};
  const update = Object.assign({}, body);
  // conversions
  if (update.uid) update.uid = parseInt(update.uid, 10);
  if (update.rigor_rank) update.rigor_rank = parseInt(update.rigor_rank, 10);
  if (update.schedule) update.schedule = new Date(update.schedule);

  if (req.files && req.files.length) {
    update.files = req.files.map((f) => ({
      fieldname: f.fieldname,
      originalname: f.originalname,
      mimetype: f.mimetype,
      size: f.size,
      url: `/uploads/${f.filename}`,
    }));
  }

  if (typeof update.attendees === "string") {
    try {
      update.attendees = JSON.parse(update.attendees);
    } catch (e) {
      update.attendees = update.attendees
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }

  const existing = await eventsCol.findOne({ _id });
  if (!existing) return res.status(404).json({ error: "Event not found" });

  // merge existing and update so that unspecified fields remain
  const merged = Object.assign({}, existing, update);
  await eventsCol.replaceOne({ _id }, merged);
  res.json({ id: _id });
});

// DELETE /events/:id
router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  const eventsCol = getCollection("events");
  const _id = ObjectId.isValid(id) ? new ObjectId(id) : null;
  if (!_id) return res.status(400).json({ error: "Invalid id" });

  const result = await eventsCol.deleteOne({ _id });
  if (result.deletedCount === 0)
    return res.status(404).json({ error: "Event not found" });
  res.json({ success: true });
});

module.exports = router;
