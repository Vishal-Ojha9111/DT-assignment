require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
require('express-async-errors');

const { connectToDB } = require('./lib/db');
const eventsRouter = require('./routes/events');
const { errorHandler, notFound } = require('./middleware/errors');

const app = express();

app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static('uploads'));

app.use('/api/v3/app/events', eventsRouter);

app.use(notFound);
app.use(errorHandler);

async function start(port = process.env.PORT || 3000) {
  await connectToDB();
  return new Promise((resolve) => {
    const server = app.listen(port, () => {
      console.log(`Server running on port ${port}`);
      resolve(server);
    });
  });
}

module.exports = { app, start };

if (require.main === module) {
  start().catch((err) => {
    console.error('Failed to connect to DB', err);
    process.exit(1);
  });
}
