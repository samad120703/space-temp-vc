
const { ChannelType, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } = require('discord.js');
const Guild = require('../models/Guild.js');
const TempChannel = require('../models/TempChannel.js');
const channelManager = require('../services/channelManager.js');
const gameService = require('../services/gameService.js');
const { ButtonBuilder: CustomButtonBuilder } = require('../utils/buttonBuilder.js');
const config = require('../config/config.js');

module.exports = {
    name: 'voiceStateUpdate',
    async execute(oldState, newState) {
        try {
            // Handle user joining a channel
            if (!oldState.channelId && newState.channelId) {
                await handleUserJoin(newState);
            }
            
            // Handle user leaving a channel
            if (oldState.channelId && !newState.channelId) {
                await handleUserLeave(oldState);
            }
            
            // Handle user switching channels
            if (oldState.channelId && newState.channelId && oldState.channelId !== newState.channelId) {
                await handleUserLeave(oldState);
                await handleUserJoin(newState);
            }

            // Update lobby status for temp channels
            await updateLobbyStatus(newState);

        } catch (error) {
            console.error('Voice state update error:', error);
        }
    }
};

async function handleUserJoin(voiceState) {
    const { member, channel, guild } = voiceState;
    
    // Get guild data
    const guildData = await Guild.findOne({ guildId: guild.id });
    if (!guildData || !guildData.joinToCreateChannelId) return;

    // Check if user joined the join-to-create channel
    if (channel.id === guildData.joinToCreateChannelId) {
        await createTempChannel(member, guild, guildData);
    }

    // Update member count for existing temp channels
    await updateTempChannelActivity(channel, guild);
}

async function handleUserLeave(voiceState) {
    const { channel, guild } = voiceState;
    if (!channel) return;

    // Check if it's a temp channel and if it's empty
    const tempChannel = await TempChannel.findOne({ channelId: channel.id });
    if (tempChannel && channel.members.size === 0) {
        // Delete empty temp channel after delay
        setTimeout(async () => {
            const updatedChannel = guild.channels.cache.get(channel.id);
            if (updatedChannel && updatedChannel.members.size === 0) {
                await channelManager.deleteTempChannel(updatedChannel, guild);
            }
        }, config.channelSettings.cleanupDelay);
    }

    // Update member count
    await updateTempChannelActivity(channel, guild);
}

async function createTempChannel(member, guild, guildData) {
    try {
        // Detect user's current game
        const detectedGame = await gameService.detectUserGame(member);
        
        if (detectedGame) {
            // Create channel with detected game name immediately
            console.log(`Game detected: ${detectedGame.name} for ${member.user.tag}`);
            await createChannelWithGame(member, guild, guildData, detectedGame);
        } else {
            // Show button for modal (NO immediate channel creation)
            console.log(`No game detected for ${member.user.tag}, showing modal button`);
            await showImmediateModal(member, guild, guildData);
        }

    } catch (error) {
        console.error('Error creating temp channel:', error);
        // Only create default channel if there's a critical error
        console.log('Critical error, creating default channel as fallback');
        const defaultName = `${member.displayName}'s Channel`;
        await createChannelWithCustomName(member, guild, guildData, defaultName);
    }
}

async function showImmediateModal(member, guild, guildData) {
    try {
        console.log(`Showing immediate modal for ${member.user.tag}`);
        
        // Initialize the global client object if it doesn't exist
        if (!global.client) {
            global.client = member.client;
        }
        
        // Initialize pendingModalUsers if it doesn't exist
        if (!global.client.pendingModalUsers) {
            global.client.pendingModalUsers = new Map();
        }

        // Store user data for modal handling
        global.client.pendingModalUsers.set(member.id, {
            guildId: guild.id,
            guildData: guildData,
            timestamp: Date.now()
        });

        console.log(`Stored user data for ${member.user.tag}, looking for notification channel`);

        // Get the specific notification channel from .env
        const NOTIFICATION_CHANNEL_ID = process.env.TEMP_CHANNEL_NOTIFICATION_ID;
        const textChannel = guild.channels.cache.get(NOTIFICATION_CHANNEL_ID);

        if (!textChannel) {
            console.log('Notification channel not found, creating default channel');
            // If notification channel not found, create default channel
            const defaultName = `${member.displayName}'s Channel`;
            await createChannelWithCustomName(member, guild, guildData, defaultName);
            return;
        }

        console.log(`Found notification channel: ${textChannel.name}, creating button`);

        // Create button that immediately triggers modal
        const button = new ButtonBuilder()
            .setCustomId(`instant_modal_${member.id}`)
            .setLabel('🎮 Name Your Channel')
            .setStyle(ButtonStyle.Primary);

        const row = new ActionRowBuilder().addComponents(button);

        const embed = new EmbedBuilder()
            .setColor('#3498db')
            .setTitle('🎮 No Game Detected')
            .setDescription(`${member}, click the button below to name your voice channel!\n\n⏱️ **Auto-creating in 20 seconds** with default name if no response.`);

        console.log('Sending message with button...');

        const message = await textChannel.send({
            content: `${member}`,
            embeds: [embed],
            components: [row]
        });

        console.log(`Message sent successfully to ${textChannel.name}`);

        // Auto-delete the message after 20 seconds
        setTimeout(() => {
            message.delete().catch(() => {});
        }, 20000);

        // Auto-create default channel after 20 seconds ONLY if user hasn't responded
        setTimeout(async () => {
            console.log(`20 seconds passed, checking if user ${member.user.tag} still needs default channel`);
            const userData = global.client.pendingModalUsers?.get(member.id);
            if (userData) {
                console.log(`Creating default channel for ${member.user.tag} (no response)`);
                // User hasn't created channel yet, create default
                const defaultName = `${member.displayName}'s Channel`;
                await createChannelWithCustomName(member, guild, guildData, defaultName);
                global.client.pendingModalUsers.delete(member.id);
            } else {
                console.log(`User ${member.user.tag} already created channel, no default needed`);
            }
        }, 20000);

    } catch (error) {
        console.error('Error in showImmediateModal:', error);
        console.log('Error in modal function, creating default channel as fallback');
        // Only create default channel if there's an error in the modal process
        const defaultName = `${member.displayName}'s Channel`;
        await createChannelWithCustomName(member, guild, guildData, defaultName);
    }
}

async function createChannelWithGame(member, guild, guildData, gameInfo) {
    try {
        const channelName = `🎮 ${gameInfo.name}`;
        
        // Build permission overwrites array
        const permissionOverwrites = [
            {
                id: guild.roles.everyone.id,
                allow: ['ViewChannel', 'Connect', 'Speak', 'UseVAD']
            },
            {
                id: member.id,
                allow: ['ViewChannel', 'Connect', 'Speak', 'UseVAD', 'ManageChannels', 'MoveMembers']
            }
        ];

        // Add blocked role if it exists
        if (process.env.BLOCKED_ROLE_ID) {
            permissionOverwrites.push({
                id: process.env.BLOCKED_ROLE_ID,
                deny: ['ViewChannel', 'Connect']
            });
        }
        
        // Create ONLY the temporary voice channel
        const tempVoiceChannel = await guild.channels.create({
            name: channelName,
            type: ChannelType.GuildVoice,
            parent: guildData.categoryId,
            permissionOverwrites: permissionOverwrites
        });

        // Move user to the new channel
        await member.voice.setChannel(tempVoiceChannel);

        // Save to database
        const tempChannelData = new TempChannel({
            channelId: tempVoiceChannel.id,
            textChannelId: null, // No separate text channel
            guildId: guild.id,
            ownerId: member.id,
            gameName: gameInfo.name,
            originalName: channelName
        });

        await tempChannelData.save();

        // Add to guild data
        guildData.tempChannels.push({
            channelId: tempVoiceChannel.id,
            textChannelId: null,
            ownerId: member.id,
            gameName: gameInfo.name
        });

        await guildData.save();

        // Wait a moment for the user to be moved, then send control panel to VC text chat
        setTimeout(async () => {
            await sendControlPanelToVoiceChannel(tempVoiceChannel, member, tempChannelData, gameInfo);
        }, 2000);

        console.log(`Created temp channel: ${channelName} for ${member.user.tag}`);

    } catch (error) {
        console.error('Error creating channel with game:', error);
    }
}

async function createChannelWithCustomName(member, guild, guildData, customName) {
    try {
        console.log(`Creating channel with custom name: ${customName} for ${member.user.tag}`);
        
        const channelName = `🎮 ${customName}`;
        
        // Build permission overwrites array
        const permissionOverwrites = [
            {
                id: guild.roles.everyone.id,
                allow: ['ViewChannel', 'Connect', 'Speak', 'UseVAD']
            },
            {
                id: member.id,
                allow: ['ViewChannel', 'Connect', 'Speak', 'UseVAD', 'ManageChannels', 'MoveMembers']
            }
        ];

        // Add blocked role if it exists
        if (process.env.BLOCKED_ROLE_ID) {
            permissionOverwrites.push({
                id: process.env.BLOCKED_ROLE_ID,
                deny: ['ViewChannel', 'Connect']
            });
        }
        
        // Create ONLY the temporary voice channel
        const tempVoiceChannel = await guild.channels.create({
            name: channelName,
            type: ChannelType.GuildVoice,
            parent: guildData.categoryId,
            permissionOverwrites: permissionOverwrites
        });

        // Move user to the new voice channel
        await member.voice.setChannel(tempVoiceChannel);

        // Save to database
        const tempChannelData = new TempChannel({
            channelId: tempVoiceChannel.id,
            textChannelId: null, // No separate text channel
            guildId: guild.id,
            ownerId: member.id,
            gameName: customName,
            originalName: channelName
        });

        await tempChannelData.save();

        // Add to guild data
        guildData.tempChannels.push({
            channelId: tempVoiceChannel.id,
            textChannelId: null,
            ownerId: member.id,
            gameName: customName
        });

        await guildData.save();

        // Wait a moment for the user to be moved, then send control panel to VC text chat
        setTimeout(async () => {
            await sendControlPanelToVoiceChannel(tempVoiceChannel, member, tempChannelData);
        }, 2000);

        console.log(`Created custom temp channel: ${channelName} for ${member.user.tag}`);

        return tempVoiceChannel;

    } catch (error) {
        console.error('Error creating channel with custom name:', error);
        return null;
    }
}

async function sendControlPanelToVoiceChannel(voiceChannel, owner, tempChannelData, gameInfo = null) {
    try {
        // Send the control panel directly to the voice channel's text chat
        const currentTime = new Date();
        const timeString = currentTime.toLocaleTimeString('en-US', { 
            hour12: false, 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        const dateString = currentTime.toLocaleDateString('en-GB');

        // Create the detailed control panel embed (like in the first image)
        const controlPanelEmbed = new EmbedBuilder()
            .setColor('#5865F2') // Discord purple color
            .setTitle('⚙️ Voice Channel Control Panel')
            .addFields(
                {
                    name: '👑 Channel Information',
                    value: `**Owner:** ${owner}\n**Name:** 🎮 ${tempChannelData.gameName}\n**Limit:** ${tempChannelData.settings?.userLimit || 'Unlimited'}\n**Status:** ${tempChannelData.settings?.isLocked ? 'Locked 🔒' : 'Unlocked 🔓'}\n**Visibility:** ${tempChannelData.settings?.isGhosted ? 'Hidden 👻' : 'Visible 👁️'}\n**Members:** ${voiceChannel.members.size} user connected`,
                    inline: false
                },
                {
                    name: '🎮 Game Information',
                    value: `**Current Game:** ${tempChannelData.gameName}\n**Status:** ${tempChannelData.settings?.customStatus || 'No custom status'}`,
                    inline: false
                },
                {
                    name: '💡 Quick Tips',
                    value: `1. Use **"Set Game"** to change channel name\n2. **"Set Limit"** controls max users\n3. **"Lock/Unlock"** prevents new joins\n4. **"Ghost"** hides channel from everyone\n5. **"Claim"** transfers ownership when owner leaves`,
                    inline: false
                }
            )
            .setFooter({ 
                text: `Made by Samad • ${dateString} • Today at ${timeString}` 
            })
            .setTimestamp();

        // Create buttons (matching the style from the image)
        const row1 = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId(`setgame_${voiceChannel.id}`)
                    .setLabel('🎮 Set Game')
                    .setStyle(ButtonStyle.Primary),
                new ButtonBuilder()
                    .setCustomId(`setlimit_${voiceChannel.id}`)
                    .setLabel('👥 Set Limit')
                    .setStyle(ButtonStyle.Secondary),
                new ButtonBuilder()
                    .setCustomId(`lock_${voiceChannel.id}`)
                    .setLabel('🔒 Lock')
                    .setStyle(ButtonStyle.Danger),
                new ButtonBuilder()
                    .setCustomId(`unlock_${voiceChannel.id}`)
                    .setLabel('🔓 Unlock')
                    .setStyle(ButtonStyle.Success)
            );

        const row2 = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId(`ghost_${voiceChannel.id}`)
                    .setLabel('👻 Ghost')
                    .setStyle(ButtonStyle.Secondary),
                new ButtonBuilder()
                    .setCustomId(`unghost_${voiceChannel.id}`)
                    .setLabel('👁️ Unghost')
                    .setStyle(ButtonStyle.Secondary),
                new ButtonBuilder()
                    .setCustomId(`kick_${voiceChannel.id}`)
                    .setLabel('👢 Kick User')
                    .setStyle(ButtonStyle.Danger),
                new ButtonBuilder()
                    .setCustomId(`allow_${voiceChannel.id}`)
                    .setLabel('✅ Allow User')
                    .setStyle(ButtonStyle.Success)
            );

        const row3 = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId(`setstatus_${voiceChannel.id}`)
                    .setLabel('📝 Set Status')
                    .setStyle(ButtonStyle.Secondary),
                new ButtonBuilder()
                    .setCustomId(`claim_${voiceChannel.id}`)
                    .setLabel('👑 Claim')
                    .setStyle(ButtonStyle.Primary)
            );

        // Send the main control panel message TO THE VOICE CHANNEL'S TEXT CHAT
        const controlMessage = await voiceChannel.send({
            content: `🎮 **Control Panel for ${voiceChannel.name}**\n👑 **Owner:** ${owner} (Only you can use these controls)\n🔗 **Voice Channel:** ${voiceChannel}`,
            embeds: [controlPanelEmbed],
            components: [row1, row2, row3]
        });

        // Send welcome message TO THE VOICE CHANNEL'S TEXT CHAT
        
        // Store the control panel info
        tempChannelData.controlPanelMessageId = controlMessage.id;
        tempChannelData.controlPanelChannelId = voiceChannel.id; // Same as voice channel
        await tempChannelData.save();

        console.log(`Control panel sent to voice channel: ${voiceChannel.name}`);

    } catch (error) {
        console.error('Error sending control panel to voice channel:', error);
    }
}

async function updateTempChannelActivity(channel, guild) {
    try {
        const tempChannel = await TempChannel.findOne({ channelId: channel.id });
        if (!tempChannel) return;

        // Update member count and last activity
        tempChannel.activity.memberCount = channel.members.size;
        tempChannel.activity.lastActivity = new Date();

        await tempChannel.save();

    } catch (error) {
        console.error('Error updating temp channel activity:', error);
    }
}

async function updateLobbyStatus(voiceState) {
    try {
        const { member, channel } = voiceState;
        if (!channel) return;

        const tempChannel = await TempChannel.findOne({ channelId: channel.id });
        if (!tempChannel || !tempChannel.gameName) return;

        // Only update if user has set a custom status
        if (tempChannel.settings.customStatus) {
            const lobbyInfo = await gameService.getLobbyInfo(member, tempChannel.gameName);
            
            if (lobbyInfo && lobbyInfo.hasLobby) {
                let statusText = '';
                if (lobbyInfo.lobbySize > 1) {
                    statusText = `${lobbyInfo.lobbySize} in lobby`;
                } else {
                    statusText = 'In game';
                }

                // Update channel name with status
                const newName = `${tempChannel.originalName} • ${statusText}`;
                if (channel.name !== newName) {
                    await channel.setName(newName);
                }
            }
        }

    } catch (error) {
        console.error('Error in updateLobbyStatus:', error);
    }
}

// Export the createChannelWithCustomName function for use in commands
module.exports.createChannelWithCustomName = createChannelWithCustomName;