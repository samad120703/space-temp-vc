
const { Collection, REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');
const chalk = require('chalk');

class CommandHandler {
    constructor() {
        this.commands = new Collection();
    }

    async loadCommands(client) {
        try {
            const commandsPath = path.join(__dirname, '../commands');
            
            // Check if commands directory exists
            if (!fs.existsSync(commandsPath)) {
                console.log(chalk.yellow('⚠️ Commands directory not found, creating...'));
                fs.mkdirSync(commandsPath, { recursive: true });
                return;
            }

            const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

            if (commandFiles.length === 0) {
                console.log(chalk.yellow('⚠️ No command files found'));
                return;
            }

            const commands = [];

            for (const file of commandFiles) {
                try {
                    const filePath = path.join(commandsPath, file);
                    const command = require(filePath);

                    if ('data' in command && 'execute' in command) {
                        client.commands.set(command.data.name, command);
                        commands.push(command.data.toJSON());
                        console.log(chalk.blue(`📝 Loaded command: ${command.data.name}`));
                    } else {
                        console.log(chalk.yellow(`⚠️ Command at ${filePath} is missing required "data" or "execute" property.`));
                    }
                } catch (error) {
                    console.error(chalk.red(`❌ Error loading command ${file}:`), error.message);
                }
            }

            // Register slash commands
            if (commands.length > 0) {
                await this.registerCommands(commands);
            }
            
            console.log(chalk.green(`✅ Successfully loaded ${commands.length} commands`));
        } catch (error) {
            console.error(chalk.red('❌ Error in loadCommands:'), error);
        }
    }

    async registerCommands(commands) {
        try {
            if (!process.env.DISCORD_TOKEN || !process.env.CLIENT_ID) {
                console.log(chalk.yellow('⚠️ Missing DISCORD_TOKEN or CLIENT_ID, skipping command registration'));
                return;
            }

            const rest = new REST().setToken(process.env.DISCORD_TOKEN);

            console.log(chalk.blue('🔄 Started refreshing application (/) commands.'));

            if (process.env.NODE_ENV === 'development' && process.env.GUILD_ID) {
                // Register commands for specific guild during development
                await rest.put(
                    Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
                    { body: commands }
                );
                console.log(chalk.green(`✅ Successfully reloaded ${commands.length} guild commands.`));
            } else {
                // Register global commands for production
                await rest.put(
                    Routes.applicationCommands(process.env.CLIENT_ID),
                    { body: commands }
                );
                console.log(chalk.green(`✅ Successfully reloaded ${commands.length} global commands.`));
            }

        } catch (error) {
            console.error(chalk.red('❌ Error registering commands:'), error);
        }
    }

    async reloadCommand(client, commandName) {
        try {
            const commandPath = path.join(__dirname, '../commands', `${commandName}.js`);
            
            // Delete from require cache
            delete require.cache[require.resolve(commandPath)];
            
            // Reload command
            const newCommand = require(commandPath);
            client.commands.set(newCommand.data.name, newCommand);
            
            console.log(chalk.green(`✅ Reloaded command: ${commandName}`));
            return true;
        } catch (error) {
            console.error(chalk.red(`❌ Error reloading command ${commandName}:`), error);
            return false;
        }
    }

    getCommandInfo() {
        return {
            total: this.commands.size,
            commands: Array.from(this.commands.keys())
        };
    }
}

module.exports = new CommandHandler();