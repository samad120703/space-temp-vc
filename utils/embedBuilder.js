
const { EmbedBuilder } = require('discord.js');
const config = require('../config/config.js');

class CustomEmbedBuilder {
    static createSuccessEmbed(title, description) {
        return new EmbedBuilder()
            .setColor(config.colors.success)
            .setTitle(`✅ ${title}`)
            .setDescription(description)
            .setTimestamp();
    }

    static createErrorEmbed(title, description) {
        return new EmbedBuilder()
            .setColor(config.colors.error)
            .setTitle(`❌ ${title}`)
            .setDescription(description)
            .setTimestamp();
    }

    static createWarningEmbed(title, description) {
        return new EmbedBuilder()
            .setColor(config.colors.warning)
            .setTitle(`⚠️ ${title}`)
            .setDescription(description)
            .setTimestamp();
    }

    static createControlPanelEmbed(owner, tempChannelData, gameInfo = null) {
        const voiceChannel = owner.guild.channels.cache.get(tempChannelData.channelId);
        const memberCount = voiceChannel ? voiceChannel.members.size : 0;
        
        let statusText = tempChannelData.settings.customStatus || 'No custom status';
        
        // Add lobby info if available
        if (gameInfo && gameInfo.lobbyInfo && gameInfo.lobbyInfo.hasLobby) {
            const lobbySize = gameInfo.lobbyInfo.lobbySize;
            statusText = `${lobbySize} in lobby`;
        }

        const embed = new EmbedBuilder()
            .setColor(config.colors.gaming)
            .setTitle(`${config.emojis.settings} Voice Channel Control Panel`)
            .setThumbnail(config.gifs.controlPanel)
            .addFields(
                {
                    name: `${config.emojis.crown} Channel Information`,
                    value: `**Owner:** ${owner}\n` +
                           `**Name:** ${tempChannelData.originalName}\n` +
                           `**Limit:** ${tempChannelData.settings.userLimit === 0 ? 'Unlimited' : tempChannelData.settings.userLimit}\n` +
                           `**Status:** ${tempChannelData.settings.isLocked ? 'Locked 🔒' : 'Unlocked 🔓'}\n` +
                           `**Visibility:** ${tempChannelData.settings.isGhost ? 'Hidden 👻' : 'Visible 👁️'}\n` +
                           `**Members:** ${memberCount} user${memberCount !== 1 ? 's' : ''} connected`,
                    inline: false
                },
                {
                    name: `${config.emojis.gaming} Game Information`,
                    value: tempChannelData.gameName ? 
                           `**Current Game:** ${tempChannelData.gameName}\n**Status:** ${statusText}` :
                           'No game detected',
                    inline: false
                },
                {
                    name: `${config.emojis.users} Quick Tips`,
                    value: `1. Use **"Set Game"** to change channel name\n` +
                           `2. **"Set Limit"** controls max users\n` +
                           `3. **"Lock/Unlock"** prevents new joins\n` +
                           `4. **"Ghost"** hides channel from everyone\n` +
                           `5. **"Claim"** transfers ownership when owner leaves`,
                    inline: false
                }
            )
            .setFooter({ 
                text: `Made by Samad • ${new Date().toLocaleDateString()}`,
                iconURL: owner.client.user.displayAvatarURL()
            })
            .setTimestamp();

        // Add game-specific GIF if available
        if (gameInfo && gameInfo.lobbyInfo && gameInfo.lobbyInfo.hasLobby) {
            embed.setImage(config.gifs.lobby);
        } else if (tempChannelData.gameName) {
            embed.setImage(config.gifs.gaming);
        }

        return embed;
    }

    static createGameDetectionEmbed(member, gameInfo) {
        const embed = new EmbedBuilder()
            .setColor(config.colors.gaming)
            .setTitle(`${config.emojis.gaming} Game Detected!`)
            .setDescription(`**${gameInfo.name}** has been detected for ${member}`)
            .setThumbnail(member.displayAvatarURL({ dynamic: true }))
            .addFields(
                {
                    name: 'Game Details',
                    value: `**Name:** ${gameInfo.name}\n` +
                           `**Lobby Support:** ${gameInfo.hasLobby ? 'Yes' : 'No'}`,
                    inline: true
                }
            )
            .setTimestamp();

        if (gameInfo.lobbyInfo && gameInfo.lobbyInfo.hasLobby) {
            embed.addFields({
                name: 'Lobby Information',
                value: `**Players:** ${gameInfo.lobbyInfo.lobbySize}/${gameInfo.lobbyInfo.maxLobbySize}\n` +
                       `**Party ID:** ${gameInfo.lobbyInfo.partyId || 'None'}`,
                inline: true
            });
        }

        return embed;
    }

    static createChannelCreatedEmbed(member, channelName, gameInfo = null) {
        const embed = new EmbedBuilder()
            .setColor(config.colors.success)
            .setTitle(`${config.emojis.voice} Channel Created!`)
            .setDescription(`${member} created a new voice channel: **${channelName}**`)
            .setThumbnail(member.displayAvatarURL({ dynamic: true }))
            .addFields(
                {
                    name: 'Channel Details',
                    value: `**Name:** ${channelName}\n` +
                           `**Owner:** ${member}\n` +
                           `**Created:** <t:${Math.floor(Date.now() / 1000)}:R>`,
                    inline: false
                }
            )
            .setTimestamp();

        if (gameInfo) {
            embed.addFields({
                name: 'Game Information',
                value: `**Detected Game:** ${gameInfo.name}\n` +
                       `**Lobby Support:** ${gameInfo.hasLobby ? 'Yes' : 'No'}`,
                inline: false
            });

            if (gameInfo.lobbyInfo && gameInfo.lobbyInfo.hasLobby) {
                embed.addFields({
                    name: 'Lobby Status',
                    value: `**Players in Lobby:** ${gameInfo.lobbyInfo.lobbySize}/${gameInfo.lobbyInfo.maxLobbySize}`,
                    inline: false
                });
            }
        }

        return embed;
    }

    static createStatsEmbed(client, guildData) {
        const embed = new EmbedBuilder()
            .setColor(config.colors.primary)
            .setTitle(`${config.emojis.settings} Bot Statistics`)
            .setThumbnail(client.user.displayAvatarURL({ dynamic: true }))
            .addFields(
                {
                    name: 'Server Stats',
                    value: `**Guilds:** ${client.guilds.cache.size}\n` +
                           `**Users:** ${client.users.cache.size}\n` +
                           `**Channels:** ${client.channels.cache.size}`,
                    inline: true
                },
                {
                    name: 'Temp Channels',
                    value: `**Active:** ${guildData.tempChannels.length}\n` +
                           `**Total Created:** ${guildData.tempChannels.length}\n` +
                           `**Custom Games:** ${guildData.customGames.length}`,
                    inline: true
                },
                {
                    name: 'System Info',
                    value: `**Uptime:** <t:${Math.floor((Date.now() - client.uptime) / 1000)}:R>\n` +
                           `**Memory:** ${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB\n` +
                           `**Node.js:** ${process.version}`,
                    inline: true
                }
            )
            .setFooter({ text: 'TempVC Bot v2.0 • Advanced Voice Channel Management' })
            .setTimestamp();

        return embed;
    }
}

module.exports = { EmbedBuilder: CustomEmbedBuilder };