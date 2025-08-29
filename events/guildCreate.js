
const Guild = require('../models/Guild.js');

module.exports = {
    name: 'guildCreate',
    async execute(guild) {
        try {
            // Check if guild already exists in database
            const existingGuild = await Guild.findOne({ guildId: guild.id });
            
            if (!existingGuild) {
                // Create new guild entry
                const newGuild = new Guild({
                    guildId: guild.id,
                    guildName: guild.name,
                    joinToCreateChannelId: null,
                    categoryId: null,
                    tempChannels: [],
                    settings: {
                        cleanupDelay: 5000,
                        maxChannelsPerUser: 1,
                        allowedRoles: [],
                        bannedUsers: []
                    }
                });

                await newGuild.save();
                console.log(`✅ Added new guild to database: ${guild.name} (${guild.id})`);
            } else {
                console.log(`Guild already exists in database: ${guild.name} (${guild.id})`);
            }

        } catch (error) {
            console.error('Error handling guild create:', error);
        }
    }
};