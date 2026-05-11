const connectGemini = require('./geminiConnect.js');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const {buildSystemPrompt} = require('./buildSystemPrompt');
const {retrieveCharacters} = require('./retrieveCharacters');
const { Client, GatewayIntentBits } = require('discord.js');
const {checkBotTokenValidity} = require('./checkDiscordToken.js')
class CharacterManager {
    constructor(apiKey) {
        // Store the character messages and clients
        this.systemPrompt = {};
        this.client = {};
        this.processedMsgCharacter = {};
        this.characterMapping = {};
        
        // Initialize Gemini AI
        this.genAI = new GoogleGenerativeAI(apiKey);
        this.model = this.genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    }
    
    async initialSetupCharacters() {
        try {
            retrieveCharacters().then(async (characters) => {
            for (const character of characters) {
                    this.setupAndRunCharacter(character._id, character);
                }
            })
        } catch (error) {
            console.log("Error setting up characters: ",error);
        }
        
    }

    async reactChanges(change) {
        const id = change.id._id.toString();
        
        const operation = change.operationType;
        switch (operation) {
            case 'insert':
                //verify token when inserting it into DB perhaps in a full-stack backend
                this.setupAndRunCharacter(id, change.data);
                break;
            case 'delete':
                delete(this.characterMapping[id]);
                this.client[id].destroy();
                delete(this.client[id]);
                delete(this.processedMsgCharacter[id]);
                delete(this.systemPrompt[id]);
                break;
            case 'update':
                //verify token when inserting it into DB perhaps in a full-stack backend
                const changeData = change.data.updatedFields;
                await this.client[id].destroy();
                delete(this.client[id]);

                if (changeData.token) {
                    change.token = changeData.token;
                } else {
                    change.token = this.characterMapping[id][1];
                }
                if (changeData.name) {
                    change.name = changeData.name;
                } else {
                    change.name = this.characterMapping[id][0];
                }
                if (changeData.prompt) {
                    change.prompt = changeData.prompt;
                } else {
                    change.prompt = this.characterMapping[id][2];
                }
                if (changeData.rules) {
                    change.rules = changeData.rules;
                } else {
                    change.rules = this.characterMapping[id][3];
                }

                delete(this.characterMapping[id]);
                delete(this.processedMsgCharacter[id]);
                delete(this.systemPrompt[id]);
                this.setupAndRunCharacter(id, change)
                break;
            default:
                break;
        }
    }

    async setupAndRunCharacter(id, character) {
        try {
            if (!character.name || !character.token) {
                    return;
            }
            if (checkBotTokenValidity(character.token) == false) {
                return;
            }

            const characterName = character.name;
            const characterConfig = character;
            this.characterMapping[id] = [`${characterName}`, `${character.token}`, `${character.prompt}`, `${character.rules}`];

            // Load character-specific configuration
            this.systemPrompt[id] = buildSystemPrompt(characterConfig);
            this.processedMsgCharacter[id] = new Set();

            // Create Discord client
            if (!this.client[id]) {
                this.client[id] = new Client({
                intents: [
                    GatewayIntentBits.Guilds,
                    GatewayIntentBits.GuildMessages,
                    GatewayIntentBits.MessageContent,
                ],
            });
            }
            
            // Bot ready event
            this.client[id].once('ready', () => {
                console.log(`Bot is online for ${characterName}!`);
            });
            
            //Run the chatbot for each character
            connectGemini.runChatBot(this.client[id], this.model, this.processedMsgCharacter[id], this.systemPrompt[id], characterName);

            // Login to Discord
            this.client[id].login(character.token);
        } catch (error) {
            console.log("Error setting up character: ",error);
        }   
    }
}
module.exports = CharacterManager;