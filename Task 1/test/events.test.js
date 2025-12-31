const request = require('supertest');
const fs = require('fs');
const path = require('path');
const { app, start } = require('../src/index');
const { connectToTestDB, destroyTestDB, getCollection, closeDB } = require('../src/lib/db');

let server;

beforeAll(async () => {
  await connectToTestDB();
  server = await start(0); // random free port
});

afterAll(async () => {
  if (server) await new Promise((r) => server.close(r));
  await destroyTestDB();
  await closeDB();
});

test('create -> get by id -> put -> delete', async () => {
  const eventsCol = getCollection('events');

  const imagePath = path.join(__dirname, '../scripts/images/test1.jpg');
  const req = request(app).post('/api/v3/app/events');
  req.field('name', 'Test Event')
    .field('uid', '18')
    .field('tagline', 'Test tagline')
    .field('schedule', new Date().toISOString())
    .field('description', 'desc')
    .field('moderator', 'mod1')
    .field('category', 'TestCat')
    .field('sub_category', 'Sub')
    .field('rigor_rank', '2');

  if (fs.existsSync(imagePath)) {
    req.attach('files', imagePath);
  } else {
    console.warn('Test image not found at', imagePath, "— continuing without file. Add images as requested.");
  }

  const resCreate = await req.expect(201);

  expect(resCreate.body).toHaveProperty('id');
  const id = resCreate.body.id;

  // get by id
  const resGet = await request(app).get(`/api/v3/app/events?id=${id}`).expect(200);
  expect(resGet.body).toHaveProperty('_id');
  expect(resGet.body.name).toBe('Test Event');
  // if file was uploaded, ensure files array exists on document
  if (fs.existsSync(path.join(__dirname, '../scripts/images/test1.jpg'))) {
    expect(Array.isArray(resGet.body.files)).toBe(true);
    expect(resGet.body.files.length).toBeGreaterThanOrEqual(1);
  }

  // put
  const resPut = await request(app).put(`/api/v3/app/events/${id}`).send({
    name: 'Updated Event',
    uid: '19',
    tagline: 'Updated tagline',
    schedule: new Date().toISOString(),
    description: 'Updated desc',
    moderator: 'mod2',
    category: 'UpdatedCat',
    sub_category: 'Sub',
    rigor_rank: '3',
  }).expect(200);

  expect(resPut.body).toHaveProperty('id', id);

  // get again to verify update
  const resGet2 = await request(app).get(`/api/v3/app/events?id=${id}`).expect(200);
  expect(resGet2.body).toHaveProperty('_id');
  expect(resGet2.body.name).toBe('Updated Event');
  expect(resGet2.body.uid).toBe(19);
  expect(resGet2.body.rigor_rank).toBe(3);

  // delete
  await request(app).delete(`/api/v3/app/events/${id}`).expect(200);

  // ensure deleted
  const { ObjectId } = require('mongodb');
  const doc = await eventsCol.findOne({ _id: new ObjectId(id) });
  expect(doc).toBeNull();
});
