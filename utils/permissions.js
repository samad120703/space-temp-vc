
const { PermissionFlagsBits } = require('discord.js');
const TempChannel = require('../models/TempChannel.js');
const Guild = require('../models/Guild.js');

class PermissionManager {
    static isChannelOwner(userId, ownerId) {
        return userId === ownerId;
    }

    static async isGuildAdmin(member) {
        return member.permissions.has(PermissionFlagsBits.Administrator);
    }

    static async isGuildModerator(member) {
        return member.permissions.has([
            PermissionFlagsBits.ManageChannels,
            PermissionFlagsBits.ManageRoles,
            PermissionFlagsBits.KickMembers
        ]);
    }

    static async canManageChannel(member, channelId) {
        try {
            const tempChannel = await TempChannel.findOne({ channelId: channelId });
            if (!tempChannel) return false;

            // Owner can always manage
            if (this.isChannelOwner(member.id, tempChannel.ownerId)) {
                return true;
            }

            // Guild admins can manage
            if (await this.isGuildAdmin(member)) {
                return true;
            }

            // Check if user is in allowed list
            if (tempChannel.permissions.allowedUsers.includes(member.id)) {
                return true;
            }

            return false;
        } catch (error) {
            console.error('Permission check error:', error);
            return false;
        }
    }

    static async canJoinChannel(member, channelId) {
        try {
            const tempChannel = await TempChannel.findOne({ channelId: channelId });
            if (!tempChannel) return true; // Not a temp channel

            // Check if channel is locked
            if (tempChannel.settings.isLocked) {
                // Owner can always join
                if (this.isChannelOwner(member.id, tempChannel.ownerId)) {
                    return true;
                }

                // Check allowed users
                if (tempChannel.permissions.allowedUsers.includes(member.id)) {
                    return true;
                }

                // Guild admins can join
                if (await this.isGuildAdmin(member)) {
                    return true;
                }

                return false;
            }

            // Check if user is banned
            if (tempChannel.permissions.bannedUsers.includes(member.id)) {
                // Owner and admins can override bans
                if (this.isChannelOwner(member.id, tempChannel.ownerId) || 
                    await this.isGuildAdmin(member)) {
                    return true;
                }
                return false;
            }

            return true;
        } catch (error) {
            console.error('Join permission check error:', error);
            return true; // Default to allow
        }
    }

    static async canViewChannel(member, channelId) {
        try {
            const tempChannel = await TempChannel.findOne({ channelId: channelId });
            if (!tempChannel) return true;

            // Check if channel is ghosted
            if (tempChannel.settings.isGhost) {
                // Owner can always view
                if (this.isChannelOwner(member.id, tempChannel.ownerId)) {
                    return true;
                }

                // Members currently in the channel can view
                const voiceChannel = member.guild.channels.cache.get(channelId);
                if (voiceChannel && voiceChannel.members.has(member.id)) {
                    return true;
                }

                // Guild admins can view
                if (await this.isGuildAdmin(member)) {
                    return true;
                }

                return false;
            }

            return true;
        } catch (error) {
            console.error('View permission check error:', error);
            return true;
        }
    }

    static async updateChannelPermissions(channel, tempChannelData) {
        try {
            const guild = channel.guild;
            const owner = guild.members.cache.get(tempChannelData.ownerId);

            if (!owner) return;

            // Base permissions for everyone
            const everyonePermissions = {
                ViewChannel: !tempChannelData.settings.isGhost,
                Connect: !tempChannelData.settings.isLocked,
                Speak: true,
                UseVAD: true
            };

            await channel.permissionOverwrites.set([
                {
                    id: guild.roles.everyone.id,
                    allow: Object.entries(everyonePermissions)
                        .filter(([, value]) => value)
                        .map(([key]) => PermissionFlagsBits[key]),
                    deny: Object.entries(everyonePermissions)
                        .filter(([, value]) => !value)
                        .map(([key]) => PermissionFlagsBits[key])
                },
                {
                    id: owner.id,
                    allow: [
                        PermissionFlagsBits.ViewChannel,
                        PermissionFlagsBits.Connect,
                        PermissionFlagsBits.Speak,
                        PermissionFlagsBits.UseVAD,
                        PermissionFlagsBits.ManageChannels,
                        PermissionFlagsBits.MoveMembers
                    ]
                }
            ]);

            // Add permissions for allowed users
            for (const userId of tempChannelData.permissions.allowedUsers) {
                const user = guild.members.cache.get(userId);
                if (user) {
                    await channel.permissionOverwrites.edit(user, {
                        ViewChannel: true,
                        Connect: true,
                        Speak: true,
                        UseVAD: true
                    });
                }
            }

            // Add deny permissions for banned users
            for (const userId of tempChannelData.permissions.bannedUsers) {
                const user = guild.members.cache.get(userId);
                if (user && user.id !== tempChannelData.ownerId) {
                    await channel.permissionOverwrites.edit(user, {
                        ViewChannel: false,
                        Connect: false
                    });
                }
            }

        } catch (error) {
            console.error('Error updating channel permissions:', error);
        }
    }

    static async hasSetupPermissions(member) {
        return member.permissions.has([
            PermissionFlagsBits.Administrator,
            PermissionFlagsBits.ManageChannels,
            PermissionFlagsBits.ManageGuild
        ]);
    }

    static async canUseCommand(member, commandName) {
        switch (commandName) {
            case 'setup':
                return await this.hasSetupPermissions(member);
            case 'add_game_to_sp':
                return member.permissions.has(PermissionFlagsBits.ManageChannels);
            case 'help':
                return true;
            default:
                return true;
        }
    }

    static async logPermissionChange(guild, channelId, userId, action, moderatorId) {
        try {
            // Log permission changes for audit purposes
            console.log(`Permission change: ${action} for user ${userId} in channel ${channelId} by ${moderatorId}`);
            
            // You could extend this to log to a database or audit channel
            const guildData = await Guild.findOne({ guildId: guild.id });
            if (guildData && guildData.settings.auditLogChannel) {
                const auditChannel = guild.channels.cache.get(guildData.settings.auditLogChannel);
                if (auditChannel) {
                    // Send audit log message
                }
            }
        } catch (error) {
            console.error('Error logging permission change:', error);
        }
    }
}

module.exports = { checkPermissions: PermissionManager };