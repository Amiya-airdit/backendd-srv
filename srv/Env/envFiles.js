const { ObjectId } = require("bson");
const uri = "mongodb+srv://azure:omJdbFpGU5RJBqQm@cluster1.qbami.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1";
const { MongoClient } = require("mongodb");
const dbName = "AGPTRIAL";

let client;
let db;

async function connectToDB() {
  if (db) return db; 

  if (!client) {
    client = new MongoClient(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
  }

  await client.connect();
  db = client.db(dbName);
  console.log("MongoDB connected.");
  return db;
}

module.exports = {
  connectToDB,
  ObjectId,
};
