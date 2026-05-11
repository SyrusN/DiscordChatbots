const {cleanOldMemories} = require('./cleanOldMemories');
const MAX_DAYS = 10;
/**
 * Add a conversation to the user's memory
 * @param {string} userId - Discord user ID
 * @param {string} userMessage - User's message
 * @param {string} botResponse - Bot's response
 */
//Add to charcter memory collection MongoDB
async function addToMemory(inputUserId, mongoClient, inputUserMessage, inputBotResponse) {
  try {    
    await mongoClient.insertOne({
      userMessage: inputUserMessage,
      botResponse: inputBotResponse,
      userId: inputUserId,
      timestamp: Date.now()
    });
    
    await mongoClient.createIndex({timestamp: 1});

    await cleanOldMemories(inputUserId, MAX_DAYS, mongoClient);
  
    const documentCount = await mongoClient.countDocuments({userId: inputUserId});
    console.log(`💾 Stored conversation for user ${inputUserId} (${documentCount} conversations/${MAX_DAYS} days)`);
  } catch (error) {
    throw new Error('Memory storage error:', error);
  }
}
module.exports = {
  addToMemory
};