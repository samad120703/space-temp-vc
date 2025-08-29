
const TempChannel = require('../models/TempChannel.js');
const Guild = require('../models/Guild.js');

class ChannelManager {
    async deleteTempChannel(voiceChannel, guild) {
        try {
            const tempChannel = await TempChannel.findOne({ channelId: voiceChannel.id });
            if (!tempChannel) return false;

            // Delete the accompanying text channel if it exists
            if (tempChannel.textChannelId) {
                const textChannel = guild.channels.cache.get(tempChannel.textChannelId);
                if (textChannel) {
                    await textChannel.delete();
                }
            }

            // Delete the voice channel
            await voiceChannel.delete();

            // Remove from database
            await TempChannel.deleteOne({ channelId: voiceChannel.id });

            // Remove from guild data
            const guildData = await Guild.findOne({ guildId: guild.id });
            if (guildData) {
                guildData.tempChannels = guildData.tempChannels.filter(
                    channel => channel.channelId !== voiceChannel.id
                );
                await guildData.save();
            }

            console.log(`Deleted temp channel: ${voiceChannel.name}`);
            return true;

        } catch (error) {
            console.error('Error deleting temp channel:', error);
            return false;
        }
    }

    async updateChannelName(voiceChannel, gameName, tempChannel) {
        try {
            const newName = `🎮 ${gameName}`;
            await voiceChannel.setName(newName);

            // Update text channel name too
            if (tempChannel.textChannelId) {
                const textChannel = voiceChannel.guild.channels.cache.get(tempChannel.textChannelId);
                if (textChannel) {
                    const newTextName = `💬-${gameName.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
                    await textChannel.setName(newTextName);
                }
            }

            // Update database
            tempChannel.gameName = gameName;
            tempChannel.originalName = newName;
            await tempChannel.save();

            return true;
        } catch (error) {
            console.error('Error updating channel name:', error);
            return false;
        }
    }

    async updateChannelLimit(voiceChannel, limit, tempChannel) {
        try {
            await voiceChannel.setUserLimit(limit);

            // Update database
            tempChannel.settings.userLimit = limit;
            await tempChannel.save();

            return true;
        } catch (error) {
            console.error('Error updating channel limit:', error);
            return false;
        }
    }

    async lockChannel(voiceChannel, tempChannel) {
        try {
            // Update permissions to prevent new joins
            await voiceChannel.permissionOverwrites.edit(voiceChannel.guild.roles.everyone, {
                Connect: false
            });

            // Update database
            tempChannel.settings.isLocked = true;
            await tempChannel.save();

            return true;
        } catch (error) {
            console.error('Error locking channel:', error);
            return false;
        }
    }

    async unlockChannel(voiceChannel, tempChannel) {
        try {
            // Update permissions to allow new joins
            await voiceChannel.permissionOverwrites.edit(voiceChannel.guild.roles.everyone, {
                Connect: true
            });

            // Update database
            tempChannel.settings.isLocked = false;
            await tempChannel.save();

            return true;
        } catch (error) {
            console.error('Error unlocking channel:', error);
            return false;
        }
    }

    async ghostChannel(voiceChannel, tempChannel) {
        try {
            // Hide channel from everyone except owner
            await voiceChannel.permissionOverwrites.edit(voiceChannel.guild.roles.everyone, {
                ViewChannel: false
            });

            // Update database
            tempChannel.settings.isGhosted = true;
            await tempChannel.save();

            return true;
        } catch (error) {
            console.error('Error ghosting channel:', error);
            return false;
        }
    }

    async unghostChannel(voiceChannel, tempChannel) {
        try {
            // Make channel visible to everyone
            await voiceChannel.permissionOverwrites.edit(voiceChannel.guild.roles.everyone, {
                ViewChannel: true
            });

            // Update database
            tempChannel.settings.isGhosted = false;
            await tempChannel.save();

            return true;
        } catch (error) {
            console.error('Error unghosting channel:', error);
            return false;
        }
    }

    async transferOwnership(voiceChannel, newOwner, tempChannel) {
        try {
            // Update permissions
            await voiceChannel.permissionOverwrites.edit(newOwner, {
                ViewChannel: true,
                Connect: true,
                Speak: true,
                UseVAD: true,
                ManageChannels: true,
                MoveMembers: true
            });

            // Update database
            tempChannel.ownerId = newOwner.id;
            await tempChannel.save();

            return true;
        } catch (error) {
            console.error('Error transferring ownership:', error);
            return false;
        }
    }
}

module.exports = new ChannelManager();