const {generateAIResponse} = require('./utils/aiResponse.js');
    function runChatBot (client, model, processedMessages, systemPrompt, botName) {
        // Message event handler
        client.on('messageCreate', async (message) => {
            // Ignore bot messages
        if (message.author.bot) return;

        // Only respond when mentioned
        if (!message.mentions.has(client.user)) return;

        // Prevent duplicate processing
        if (processedMessages.has(message.id)) return;
        processedMessages.add(message.id);

        // Clean up old message IDs (keep only last 100)
        if (processedMessages.size > 100) {
            const oldIds = Array.from(processedMessages).slice(0, processedMessages.size - 100);
            oldIds.forEach(id => processedMessages.delete(id));
        }

        try {
            console.log(`Processing message from ${message.author.username}: "${message.content}"`);
            // Generate AI response using utility
            const response = await generateAIResponse(
                message.content,
                model,
                systemPrompt,
                message.author.username,
                botName
            );

            // Send response
            await message.reply(response);

            console.log(`✅ Responded to ${message.author.username}`);

        } catch (error) {
            console.error('❌ Error:', error);
            await message.reply('Sorry, I had an error processing your message.');
        }
        });
    }
    
module.exports = {
    runChatBot
}