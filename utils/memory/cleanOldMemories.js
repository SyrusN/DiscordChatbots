/**
 * Clean old memories (optional - for memory management)
 * Remove conversations older than specified days
 * @param {number} daysOld - Days to keep conversations
 */
//deleteMany({interactionDate < parse(Date.now() - daysOld)})
//day = one day in ms since 1970 UNIX time
//daysOldMs = day * daysOld
//deleteMany({$expr: {$lt: ["$interactDate", daysOldMs]}});
//
//find dates less than Date.now() - 7 days/daysOld and delete them.
async function cleanOldMemories(inputUserId, daysOld, mongoClient) {
  try {
    const minute = 1000 * 60; //60,000ms in one minute
    const hour = minute * 60;
    const day = hour * 24;
    const daysOldMs = day * daysOld;
    const date = Date.now();
    const cutoffDate = date - daysOldMs;
   
    await mongoClient.deleteMany({userId: inputUserId, timestamp: {$lt: cutoffDate}});
    console.log(`🧹 Cleaned old memories for ${inputUserId} user`);
  } catch (error) {
    console.log(`Memory deletion error: ${error}`)
  }
  
}
module.exports = {
  cleanOldMemories
};