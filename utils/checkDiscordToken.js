
const Discord = require('discord.js');

/**
 * Function to check if a token is valid by attempting to log in with it.
 *
 * @param {string} token - The token to check.
 * @returns {boolean} True if the token is valid, false otherwise.
 */
//Note: This needs some work.
async function checkBotTokenValidity(token) {
    const tempClient = new Discord.Client({
                    intents: [],
                    });
    
    try {
        await tempClient.login(token);
        tempClient.destroy();
        return true;
    } catch (err) {
        console.error("Invalid token:", err);
        return false;
    }
}

module.exports = {
    checkBotTokenValidity
}
                    