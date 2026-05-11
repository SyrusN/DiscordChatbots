const { MongoClient, ServerApiVersion } = require('mongodb');
const dotenv = require('dotenv');
dotenv.config({ path: './.env' });
const uri = process.env.MONGODB_CONNECTION_STRING;

class MongoClientManager {
  constructor(uri) {
    this.mongoClient = new MongoClient(uri, {
    serverApi: {
      version: ServerApiVersion.v1,
      strict: true,
      deprecationErrors: true,
      }
    });
  }
  // Create a MongoClient with a MongoClientOptions object to set the Stable API version
  async setDB(db) {
      try {
        this.db = this.mongoClient.db(db);
        // Connect the mongoClient to the server	(optional starting in v4.7)
        await this.mongoClient.connect();
      } catch (err) {
        console.error("Error setting DB: ", err);
      }
      return this.db;
  }
  async createCollection(collection) {
    this.db.createCollection(`${collectionName}-memory`);
  }
  async setCollection(collection) {
      try {
        this.collection = this.db.collection(collection);
        // Connect the mongoClient to the server	(optional starting in v4.7)
        await this.mongoClient.connect();
      } catch (err) {
        console.error("Error setting Collection: ", err);
      }
      return this.collection;
  }
  async connect() {
      try {
        // Connect the mongoClient to the server	(optional starting in v4.7)
        await this.mongoClient.connect();
        console.log("Connected to MongoDB");
      } catch (err) {
        console.error("Error connecting to MongoDB: ", err);
      }
  }
 async monitorChange(watchCond, changeHandler) {
    try {
        const changeStream = this.db.watch(watchCond);
        changeStream.on('change', (change) => {
            const newNotification = change.documentKey;
            const operation = change.operationType;
            if (change.fullDocument) {
                const returnChange = {
                    "id"           : newNotification,
                    "data"         : change.fullDocument,
                    "operationType": operation
                };
                changeHandler(returnChange);
            } else if (change.updateDescription) {
                const returnChange = {
                    "id"                 : newNotification,
                    "data"               : change.updateDescription,
                    "operationType"      : operation
                };
                changeHandler(returnChange);
            } else {
                const returnChange = {
                    "id"           : newNotification,
                    "operationType": operation
                };
                changeHandler(returnChange);
            }
            
        });
    } catch (err) {
        console.error("Error monitoring:", err);
    }    
}
  async queryData(query) {
      try {
        const docs = await this.collection.find(query).toArray();
        // Connect the mongoClient to the server	(optional starting in v4.7)
        return docs;
      } catch (err) {
        console.error("Error finding query: ", err);
      }
  }
  async disconnectConnection() {
    await this.mongoClient.close();
  }
  
  async listCollections() {
    try {
      return this.db.listCollections().toArray();
    } catch (err) {
      console.error("Error listing collections of the DB: ", err);
    }
  }

  async insertOne(document) {
    try {
      return await this.collection.insertOne(document);
    } catch (err) {
      console.error("Error inserting document: ", err);
    }
  }

  async deleteMany(filter) {
    try {
      return await this.collection.deleteMany(filter);
    } catch (err) {
      console.error("Error deleting documents: ", err);
    }
  }
  async createIndex(indexSpec) {
    try {
      return await this.collection.createIndex(indexSpec);
    } catch (err) {
      console.error("Error creating index: ", err);
    }
  }

  async findUserMemory(inputUserId, limit) {
    try {
      var memories = [];
      return this.collection.find({userId : inputUserId}, {timestamp: 1, _id: 0}).sort({timestamp: -1}).limit(limit).forEach(function(doc) {
        memories.push(doc);
      });      
      return memories || [];
    } catch (err) {
      console.log(err)
      console.error("Error finding documents: ", err);
    }
  }
  async countDocuments(filter) {
    try {
      return await this.collection.countDocuments(filter);
    } catch (err) {
      console.error("Error counting documents: ", err);
    }
  }
}
module.exports = MongoClientManager;
