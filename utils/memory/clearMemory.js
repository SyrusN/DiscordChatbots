/**
 * Clear memory for a specific user
 * @param {string} userId - Discord user ID
 */
function clearMemory(userIdInput, mongoClient) {
  mongoClient.deleteMany({userId: userIdInput});
  console.log(`🗑️ Cleared memory for user ${userIdInput}`);
}
module.exports = {
  clearMemory
};