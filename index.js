
const { Client, GatewayIntentBits, Partials, Collection } = require('discord.js');
const mongoose = require('mongoose');
const chalk = require('chalk');
require('dotenv').config();

const config = require('./config/config.js');
const commandHandler = require('./handlers/commandHandler.js');
const eventHandler = require('./handlers/eventHandler.js');

class TempVCBot {
    constructor() {
        this.client = new Client({
            intents: [
                GatewayIntentBits.Guilds,
                GatewayIntentBits.GuildVoiceStates,
                GatewayIntentBits.GuildMessages,
                GatewayIntentBits.MessageContent,
                GatewayIntentBits.GuildMembers,
                GatewayIntentBits.GuildPresences
            ],
            partials: [
                Partials.Channel,
                Partials.GuildMember,
                Partials.User
            ]
        });

        this.client.commands = new Collection();
        this.client.tempChannels = new Collection();
        this.client.gameDetection = new Collection();
        
        this.init();
    }

    async init() {
        try {
            // Connect to MongoDB
            await this.connectDatabase();
            
            // Load handlers
            await commandHandler.loadCommands(this.client);
            await eventHandler.loadEvents(this.client);
            
            // Login to Discord
            await this.client.login(process.env.DISCORD_TOKEN);
            
            console.log(chalk.green('✅ Bot successfully initialized!'));
        } catch (error) {
            console.error(chalk.red('❌ Failed to initialize bot:'), error);
            process.exit(1);
        }
    }

    async connectDatabase() {
        try {
            await mongoose.connect(process.env.MONGODB_URI, {
                useNewUrlParser: true,
                useUnifiedTopology: true,
            });
            console.log(chalk.blue('📦 Connected to MongoDB'));
        } catch (error) {
            console.error(chalk.red('❌ MongoDB connection failed:'), error);
            throw error;
        }
    }
}

// Handle process events
process.on('unhandledRejection', (reason, promise) => {
    console.error(chalk.red('Unhandled Rejection at:'), promise, chalk.red('reason:'), reason);
});

process.on('uncaughtException', (error) => {
    console.error(chalk.red('Uncaught Exception:'), error);
    process.exit(1);
});

// Start the bot
new TempVCBot();