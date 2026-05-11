const {formatMemoryForAI} = require('./memory/formatAIMemory');
const {cleanUserMessage} = require('./cleanUserMessage');
const {cleanResponse} = require('./cleanResponse');
const {addToMemory} = require('./memory/addMemory');
const MongoClientManager = require('./MongoClientManager');
const dotenv = require('dotenv');
dotenv.config({ path: './.env' });
const uri = process.env.MONGODB_CONNECTION_STRING;

const mongoClient = new MongoClientManager(uri);
const database = mongoClient.setDB("botMemoryDB");

/**
 * Generate AI response using Gemini model
 * @param {string} userMessage - The user's message
 * @param {Object} model - The Gemini AI model instance
 * @param {string} systemPrompt - The system prompt with rules
 * @param {string} userId - Discord user ID
 * @returns {Promise<string>} - The AI response
 */
async function generateAIResponse(userMessage, model, systemPrompt, userId, botName) {
  try {
    await mongoClient.connect();
    //Format bot name for collection
    const collectionName = botName.replace(' ', '-').toLowerCase();
    const collections = await mongoClient.listCollections();
    var collection = collections.find(col => col.name === `${collectionName}-memory`);

    // If collection does not exist, create it
    if (!collection) {
      await mongoClient.createCollection(`${collectionName}-memory`);
      collection = mongoClient.setCollection(`${collectionName}-memory`);
    } else {
      collection = mongoClient.setCollection(`${collectionName}-memory`);
    }

    // Clean user message (remove mentions)
    const cleanedUserMessage = cleanUserMessage(userMessage);

    // Get memory context for this user
    const memoryContext = await formatMemoryForAI(userId, mongoClient);
    // Create the full prompt with system prompt, memory context, and current message
    const fullPrompt = `${systemPrompt}${memoryContext}\n\nCurrent user message: ${cleanedUserMessage}`;

    // Generate response from AI
    const result = await model.generateContent(fullPrompt);
    const aiResponse = result.response.text();

    // Clean and validate response
    const cleanedResponse = cleanResponse(aiResponse);

    // Store this conversation in memory
    await addToMemory(userId, mongoClient, cleanedUserMessage, cleanedResponse);

    return cleanedResponse;

  } catch (error) {
    console.error('AI Response Error:', error);
    throw new Error('Failed to generate AI response');
  } finally {
    mongoClient.disconnectConnection();
  }
}
module.exports = {
  generateAIResponse,
};