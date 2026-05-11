// Import packages
const dotenv = require('dotenv');
const MongoClientManager = require('./utils/MongoClientManager');
const CharacterManager = require('./utils/CharacterManager.js');


// Load environment variables
dotenv.config();

const uri = process.env.MONGODB_CONNECTION_STRING;
const apiKey = process.env.GEMINI_API_KEY;

const watchCharDB = new MongoClientManager(uri, 'characterDB', 'characters');
watchCharDB.setDB('characterDB');
watchCharDB.setCollection('characters');
watchCharDB.connect();

//Need to get the name of the character for managing their data (CRUD style), including ones deleted in deployment
//  Deleted in deployment is simple as removing from runChatBot (implement in geminiConnect)
//  1 retrieveToken(character).then((characterToken) => retrieve Token Stuff)
//  1.1. Created in runtime -> runChatBot(new Client, model, processedMsgCharacter[newCharacter], systemPrompt[newCharacter], token.newCharacterName)

var characterManager = new CharacterManager(apiKey);
characterManager.initialSetupCharacters().then(watchCharDB.monitorChange([], (change) => characterManager.reactChanges(change)));


