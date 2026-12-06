const mongoose = require('mongoose');

async function connectDatabase(mongodbUri) {
  if (!mongodbUri) {
    throw new Error('MONGODB_URI is required to connect to MongoDB.');
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(mongodbUri);
  return mongoose.connection;
}

module.exports = {
  connectDatabase
};
