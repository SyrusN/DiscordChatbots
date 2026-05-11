const { MongoClient, ServerApiVersion } = require('mongodb');
const dotenv = require('dotenv');
dotenv.config({ path: './.env' });
const uri = process.env.MONGODB_CONNECTION_STRING;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const mongoClient = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});
const database = mongoClient.db("characterDB");
const collection = database.collection("characters");

async function retrieveCharacters() {
  try {
    // Connect the mongoClient to the server	(optional starting in v4.7)
    await mongoClient.connect();

    const docs = await collection.find({}).toArray();
    return docs;
  } catch (err) {
    console.error("Error retrieving characters:", err);
  } finally {
    // Ensures that the mongoClient will close when you finish/error
    mongoClient.close();
  }
}
module.exports = {
  retrieveCharacters
};