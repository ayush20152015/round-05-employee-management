'use strict';

const config = require('./config');
const { createApp } = require('./app');
const { openDatabase } = require('./db/database');
const { loadSampleData } = require('./db/sampleData');

const db = openDatabase(config.databaseFile);
loadSampleData(db);

createApp({ db }).listen(config.port, () => {
  console.log(`Employee API listening on http://localhost:${config.port}`);
});
