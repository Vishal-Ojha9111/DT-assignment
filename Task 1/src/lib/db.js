const { MongoClient } = require('mongodb');

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const database = process.env.DB_NAME || 'eventsdb';

let client;
let db;

async function connectToDB( dbName = database ) {
  client = new MongoClient(uri);
  await client.connect();
  db = client.db(dbName);
  console.log('Connected to MongoDB', uri, 'db:', dbName);
}

async function closeDB() {
  if (client) await client.close();
  client = null;
  db = null;
}

function getDB() {
  if (!db) throw new Error('Database not connected');
  return db;
}

function getCollection(name) {
  return getDB().collection(name);
}

function connectToTestDB() {
  return connectToDB('testdb');
}

function destroyTestDB() {
  if (!db) throw new Error('Database not connected');
  return db.dropDatabase();
}

module.exports = { connectToDB, getDB, getCollection, closeDB, connectToTestDB, destroyTestDB };
