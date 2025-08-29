
const fs = require('fs');
const path = require('path');
const chalk = require('chalk');

class EventHandler {
    constructor() {
        this.events = new Map();
    }

    async loadEvents(client) {
        try {
            const eventsPath = path.join(__dirname, '../events');
            
            // Check if events directory exists
            if (!fs.existsSync(eventsPath)) {
                console.log(chalk.yellow('⚠️ Events directory not found, creating...'));
                fs.mkdirSync(eventsPath, { recursive: true });
                return;
            }

            const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith('.js'));

            if (eventFiles.length === 0) {
                console.log(chalk.yellow('⚠️ No event files found'));
                return;
            }

            for (const file of eventFiles) {
                try {
                    const filePath = path.join(eventsPath, file);
                    const event = require(filePath);

                    if (!event.name) {
                        console.log(chalk.yellow(`⚠️ Event file ${file} is missing 'name' property`));
                        continue;
                    }

                    if (event.once) {
                        client.once(event.name, (...args) => event.execute(...args));
                    } else {
                        client.on(event.name, (...args) => event.execute(...args));
                    }

                    this.events.set(event.name, event);
                    console.log(chalk.blue(`📡 Loaded event: ${event.name}`));
                } catch (error) {
                    console.error(chalk.red(`❌ Error loading event ${file}:`), error.message);
                }
            }

            console.log(chalk.green(`✅ Successfully loaded ${this.events.size} events`));
        } catch (error) {
            console.error(chalk.red('❌ Error in loadEvents:'), error);
        }
    }

    async reloadEvent(client, eventName) {
        try {
            const eventPath = path.join(__dirname, '../events', `${eventName}.js`);
            
            // Remove existing listeners
            const event = this.events.get(eventName);
            if (event) {
                client.removeAllListeners(eventName);
            }

            // Delete from require cache
            delete require.cache[require.resolve(eventPath)];
            
            // Reload event
            const newEvent = require(eventPath);
            
            if (newEvent.once) {
                client.once(newEvent.name, (...args) => newEvent.execute(...args));
            } else {
                client.on(newEvent.name, (...args) => newEvent.execute(...args));
            }

            this.events.set(newEvent.name, newEvent);
            console.log(chalk.green(`✅ Reloaded event: ${eventName}`));
            return true;
        } catch (error) {
            console.error(chalk.red(`❌ Error reloading event ${eventName}:`), error);
            return false;
        }
    }

    getEventInfo() {
        return {
            total: this.events.size,
            events: Array.from(this.events.keys())
        };
    }
}

module.exports = new EventHandler();