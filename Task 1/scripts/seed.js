const { connectToDB, getCollection, closeDB } = require('../src/lib/db');

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomDate(start, end) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

async function seed(count = 20, db = 'eventsdb') {
  await connectToDB();
  const col = getCollection('events');
  const categories = ['Tech', 'Business', 'Art', 'Science'];
  const subcats = ['AI', 'Web', 'Mobile', 'Data', 'ML', 'Painting'];

  const docs = [];
  for (let i = 0; i < count; i++) {
    const doc = {
      type: 'event',
      uid: Math.floor(Math.random() * 1000),
      name: `Event ${Date.now()}-${i}`,
      tagline: `Tagline ${i}`,
      schedule: randomDate(new Date(2023, 0, 1), new Date(2026, 11, 31)),
      description: `Description for event ${i}`,
      moderator: `moderator${i}@example.com`,
      category: randomFrom(categories),
      sub_category: randomFrom(subcats),
      rigor_rank: Math.floor(Math.random() * 5) + 1,
      attendees: Array.from({ length: Math.floor(Math.random() * 10) }, () => Math.floor(Math.random() * 1000))
    };
    docs.push(doc);
  }

  const r = await col.insertMany(docs);
  console.log('Inserted', r.insertedCount, 'events');
  await closeDB();
}

const argvCount = parseInt(process.argv[2], 10) || 20;
const argvDB = process.argv[3] || 'eventsdb';
seed(argvCount, argvDB).catch((e) => {
  console.error(e);
  process.exit(1);
});
