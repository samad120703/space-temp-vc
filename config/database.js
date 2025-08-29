
const mongoose = require('mongoose');
const chalk = require('chalk');

class Database {
    constructor() {
        this.connection = null;
    }

    async connect() {
        try {
            this.connection = await mongoose.connect(process.env.MONGODB_URI, {
                useNewUrlParser: true,
                useUnifiedTopology: true,
                maxPoolSize: 10,
                serverSelectionTimeoutMS: 5000,
                socketTimeoutMS: 45000,
            });

            console.log(chalk.green('✅ Database connected successfully'));
            
            // Handle connection events
            mongoose.connection.on('error', (error) => {
                console.error(chalk.red('❌ Database error:'), error);
            });

            mongoose.connection.on('disconnected', () => {
                console.log(chalk.yellow('⚠️ Database disconnected'));
            });

            mongoose.connection.on('reconnected', () => {
                console.log(chalk.green('✅ Database reconnected'));
            });

        } catch (error) {
            console.error(chalk.red('❌ Database connection failed:'), error);
            throw error;
        }
    }

    async disconnect() {
        if (this.connection) {
            await mongoose.disconnect();
            console.log(chalk.blue('📦 Database disconnected'));
        }
    }
}

module.exports = new Database();