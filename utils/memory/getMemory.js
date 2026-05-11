/**
 * Get the user's conversation history
 * @param {string} userId - Discord user ID
 * @returns {Array} - Array of conversation objects
 */
const MEMORY_CONTEXT_LIMIT = 10;
async function getMemory(inputUserId, mongoClient) {
  try {
    const memories = await mongoClient.findUserMemory(inputUserId, MEMORY_CONTEXT_LIMIT);
    return memories || [];  
  } catch(error) {
    console.error('Get memory error:', error);
    throw new Error('Get memory error:', error);
  }
}
module.exports = {
  getMemory
}