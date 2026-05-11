const {getMemory} = require('./getMemory.js');
/**
 * Format memory for AI context
 * @param {string} userId - Discord user ID
 * @returns {string} - Formatted conversation history
 */
async function formatMemoryForAI(inputUserId, mongoClient) { 
  try {
    const conversations = await getMemory(inputUserId, mongoClient);

    if (conversations.length === 0) {
      return '';
    }

    let memoryContext = '\n\nPrevious conversation history:\n';

    conversations.forEach((conv, index) => {
      memoryContext += `${index + 1}. User: ${conv['userMessage']}\n`;
      memoryContext += `   Bot: ${conv['botResponse']}\n`;
    });
    memoryContext += '\nUse this context to provide more relevant and personalized responses.\n';
  
    return memoryContext;

  } catch (error) {
    console.log(`Formatting error: ${error}`)
  }
  
}
module.exports = {
  formatMemoryForAI
};