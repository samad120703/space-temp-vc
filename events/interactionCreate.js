
const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const TempChannel = require('../models/TempChannel.js');
const Guild = require('../models/Guild.js');
const channelManager = require('../services/channelManager.js');
const gameService = require('../services/gameService.js');
const { ButtonBuilder: CustomButtonBuilder } = require('../utils/buttonBuilder.js');
const { createChannelWithCustomName } = require('./voiceStateUpdate.js');

module.exports = {
    name: 'interactionCreate',
    async execute(interaction) {
        try {
            if (interaction.isChatInputCommand()) {
                await handleSlashCommand(interaction);
            } else if (interaction.isButton()) {
                await handleButtonInteraction(interaction);
            } else if (interaction.isStringSelectMenu()) {
                await handleSelectMenuInteraction(interaction);
            } else if (interaction.isModalSubmit()) {
                await handleModalSubmit(interaction);
            }
        } catch (error) {
            console.error('Interaction error:', error);
            
            const errorMessage = '❌ An error occurred while processing your request.';
            
            if (interaction.replied || interaction.deferred) {
                await interaction.followUp({ content: errorMessage, ephemeral: true });
            } else {
                await interaction.reply({ content: errorMessage, ephemeral: true });
            }
        }
    }
};

async function handleSlashCommand(interaction) {
    const command = interaction.client.commands.get(interaction.commandName);
    if (!command) return;

    await command.execute(interaction);
}

async function handleButtonInteraction(interaction) {
    const customId = interaction.customId;
    
    // Handle instant modal trigger button
    if (customId.startsWith('instant_modal_')) {
        await handleInstantModalTrigger(interaction);
        return;
    }

    // Extract channel ID from button custom ID
    const parts = customId.split('_');
    if (parts.length < 2) return;
    
    const action = parts[0];
    const channelId = parts[1];

    // Get temp channel data
    const tempChannel = await TempChannel.findOne({ channelId: channelId });
    if (!tempChannel) {
        return await interaction.reply({
            content: '❌ This channel is no longer managed by the bot.',
            ephemeral: true
        });
    }

    // Check if user is the owner
    if (interaction.user.id !== tempChannel.ownerId) {
        return await interaction.reply({
            content: '❌ Only the channel owner can use these controls.',
            ephemeral: true
        });
    }

    // Get the voice channel
    const voiceChannel = interaction.guild.channels.cache.get(channelId);
    if (!voiceChannel) {
        return await interaction.reply({
            content: '❌ Voice channel not found.',
            ephemeral: true
        });
    }

    // Handle different button actions
    switch (action) {
        case 'setgame':
            await handleSetGame(interaction, voiceChannel, tempChannel);
            break;
        case 'setlimit':
            await handleSetLimit(interaction, voiceChannel, tempChannel);
            break;
        case 'lock':
            await handleLockChannel(interaction, voiceChannel, tempChannel);
            break;
        case 'unlock':
            await handleUnlockChannel(interaction, voiceChannel, tempChannel);
            break;
        case 'ghost':
            await handleGhostChannel(interaction, voiceChannel, tempChannel);
            break;
        case 'unghost':
            await handleUnghostChannel(interaction, voiceChannel, tempChannel);
            break;
        case 'kick':
            await handleKickUser(interaction, voiceChannel, tempChannel);
            break;
        case 'allow':
            await handleAllowUser(interaction, voiceChannel, tempChannel);
            break;
        case 'setstatus':
            await handleSetStatus(interaction, voiceChannel, tempChannel);
            break;
        case 'claim':
            await handleClaimChannel(interaction, voiceChannel, tempChannel);
            break;
        default:
            await interaction.reply({
                content: '❌ Unknown action.',
                ephemeral: true
            });
    }
}

async function handleInstantModalTrigger(interaction) {
    const parts = interaction.customId.split('_');
    const userId = parts[2];

    if (interaction.user.id !== userId) {
        return await interaction.reply({
            content: '❌ This button is not for you.',
            ephemeral: true
        });
    }

    // Check if user data exists
    const userData = global.client?.pendingModalUsers?.get(userId);
    if (!userData) {
        return await interaction.reply({
            content: '❌ Session expired. Please rejoin the voice channel.',
            ephemeral: true
        });
    }

    // Create and show modal immediately
    const modal = new ModalBuilder()
        .setCustomId(`instant_name_${userId}_${userData.guildId}`)
        .setTitle('Name Your Voice Channel');

    const nameInput = new TextInputBuilder()
        .setCustomId('channel_name')
        .setLabel('What would you like to name your channel?')
        .setStyle(TextInputStyle.Short)
        .setMinLength(1)
        .setMaxLength(32)
        .setPlaceholder('Enter your channel name')
        .setRequired(true);

    const firstActionRow = new ActionRowBuilder().addComponents(nameInput);
    modal.addComponents(firstActionRow);

    await interaction.showModal(modal);
}

async function handleModalSubmit(interaction) {
    const customId = interaction.customId;
    
    if (customId.startsWith('instant_name_')) {
        await handleInstantNameSubmit(interaction);
    } else if (customId.startsWith('create_channel_modal_')) {
        await handleCreateChannelModal(interaction);
    } else if (customId.startsWith('set_limit_')) {
        await handleSetLimitSubmit(interaction);
    } else if (customId.startsWith('set_status_')) {
        await handleSetStatusSubmit(interaction);
    }
}

async function handleInstantNameSubmit(interaction) {
    const parts = interaction.customId.split('_');
    const userId = parts[2];
    const guildId = parts[3];

    if (interaction.user.id !== userId) {
        return await interaction.reply({
            content: '❌ This modal is not for you.',
            ephemeral: true
        });
    }

    const channelName = interaction.fields.getTextInputValue('channel_name');
    const member = interaction.member;

    // Get user data
    const userData = global.client?.pendingModalUsers?.get(userId);
    if (!userData) {
        return await interaction.reply({
            content: '❌ Session expired. Please rejoin the voice channel.',
            ephemeral: true
        });
    }

    const guildData = userData.guildData;

    // Check if user is still in join-to-create channel
    if (!member.voice.channelId || member.voice.channelId !== guildData.joinToCreateChannelId) {
        return await interaction.reply({
            content: `❌ You must be in the <#${guildData.joinToCreateChannelId}> channel to create a voice channel.`,
            ephemeral: true
        });
    }

    await interaction.deferReply({ ephemeral: true });

    // Create the channel
    const createdChannel = await createChannelWithCustomName(
        member,
        interaction.guild,
        guildData,
        channelName
    );

    if (createdChannel) {
        // Clean up user data
        global.client.pendingModalUsers?.delete(userId);

        await interaction.editReply({
            content: `✅ Successfully created **${createdChannel.name}**! You have been moved to your new voice channel.`
        });
    } else {
        await interaction.editReply({
            content: '❌ Failed to create voice channel. Please try again.'
        });
    }
}

async function handleCreateChannelModal(interaction) {
    const parts = interaction.customId.split('_');
    const userId = parts[3];

    if (interaction.user.id !== userId) {
        return await interaction.reply({
            content: '❌ This modal is not for you.',
            ephemeral: true
        });
    }

    const channelName = interaction.fields.getTextInputValue('channel_name');
    const member = interaction.member;

    // Get guild data
    const guildData = await Guild.findOne({ guildId: interaction.guild.id });
    if (!guildData) {
        return await interaction.reply({
            content: '❌ Guild data not found.',
            ephemeral: true
        });
    }

    // Check if user is still in join-to-create channel
    if (!member.voice.channelId || member.voice.channelId !== guildData.joinToCreateChannelId) {
        return await interaction.reply({
            content: `❌ You must be in the <#${guildData.joinToCreateChannelId}> channel to create a voice channel.`,
            ephemeral: true
        });
    }

    await interaction.deferReply({ ephemeral: true });

    // Create the channel
    const createdChannel = await createChannelWithCustomName(
        member,
        interaction.guild,
        guildData,
        channelName
    );

    if (createdChannel) {
        // Clean up pending user data if exists
        if (global.client?.pendingModalUsers) {
            global.client.pendingModalUsers.delete(userId);
        }

        await interaction.editReply({
            content: `✅ Successfully created **${createdChannel.name}**! You have been moved to your new voice channel.`
        });
    } else {
        await interaction.editReply({
            content: '❌ Failed to create voice channel. Please try again.'
        });
    }
}

async function handleSetGame(interaction, voiceChannel, tempChannel) {
    try {
        // Get available games
        const games = await gameService.getAvailableGames();
        
        if (games.length === 0) {
            return await interaction.reply({
                content: '❌ No games available.',
                ephemeral: true
            });
        }

        // Create select menu for games
        const selectMenu = CustomButtonBuilder.createGameSelectMenu(games, voiceChannel.id);
        
        await interaction.reply({
            content: '🎮 Select a game to rename your channel:',
            components: [selectMenu],
            ephemeral: true
        });
    } catch (error) {
        console.error('Error in handleSetGame:', error);
        await interaction.reply({
            content: '❌ Failed to load games.',
            ephemeral: true
        });
    }
}

async function handleSelectMenuInteraction(interaction) {
    const customId = interaction.customId;
    const value = interaction.values[0];

    if (customId.startsWith('gameselect_')) {
        const parts = value.split('_');
        const channelId = parts[1];
        const gameNameParts = parts.slice(2);
        
        // Reconstruct the game name from the parts
        let gameName = gameNameParts.join('_').replace(/_/g, ' ');
        
        // Get the original game name from available games
        const games = await gameService.getAvailableGames();
        const originalGame = games.find(game => 
            game.toLowerCase().replace(/[^a-z0-9]/g, '_').substring(0, 50) === gameNameParts.join('_')
        );
        
        if (originalGame) {
            gameName = originalGame;
        }

        const tempChannel = await TempChannel.findOne({ channelId: channelId });
        if (!tempChannel) {
            return await interaction.reply({
                content: '❌ Channel not found.',
                ephemeral: true
            });
        }

        if (interaction.user.id !== tempChannel.ownerId) {
            return await interaction.reply({
                content: '❌ Only the channel owner can change the game.',
                ephemeral: true
            });
        }

        const voiceChannel = interaction.guild.channels.cache.get(channelId);
        if (!voiceChannel) {
            return await interaction.reply({
                content: '❌ Voice channel not found.',
                ephemeral: true
            });
        }

        // Update channel name
        const success = await channelManager.updateChannelName(voiceChannel, gameName, tempChannel);
        
        if (success) {
            await interaction.reply({
                content: `✅ Channel renamed to **🎮 ${gameName}**!`,
                ephemeral: true
            });
        } else {
            await interaction.reply({
                content: '❌ Failed to rename channel.',
                ephemeral: true
            });
        }
    }
}

async function handleSetLimit(interaction, voiceChannel, tempChannel) {
    const modal = new ModalBuilder()
        .setCustomId(`set_limit_${voiceChannel.id}`)
        .setTitle('Set User Limit');

    const limitInput = new TextInputBuilder()
        .setCustomId('user_limit')
        .setLabel('User Limit (0 = unlimited)')
        .setStyle(TextInputStyle.Short)
        .setMinLength(1)
        .setMaxLength(2)
        .setPlaceholder('Enter number (0-99)')
        .setValue(tempChannel.settings.userLimit.toString())
        .setRequired(true);

    const firstActionRow = new ActionRowBuilder().addComponents(limitInput);
    modal.addComponents(firstActionRow);

    await interaction.showModal(modal);
}

async function handleSetLimitSubmit(interaction) {
    const channelId = interaction.customId.split('_')[2];
    const limitValue = interaction.fields.getTextInputValue('user_limit');
    
    const limit = parseInt(limitValue);
    if (isNaN(limit) || limit < 0 || limit > 99) {
        return await interaction.reply({
            content: '❌ Please enter a valid number between 0 and 99.',
            ephemeral: true
        });
    }

    const tempChannel = await TempChannel.findOne({ channelId: channelId });
    const voiceChannel = interaction.guild.channels.cache.get(channelId);

    if (!tempChannel || !voiceChannel) {
        return await interaction.reply({
            content: '❌ Channel not found.',
            ephemeral: true
        });
    }

    const success = await channelManager.updateChannelLimit(voiceChannel, limit, tempChannel);
    
    if (success) {
        const limitText = limit === 0 ? 'unlimited' : limit.toString();
        await interaction.reply({
            content: `✅ User limit set to **${limitText}**!`,
            ephemeral: true
        });
    } else {
        await interaction.reply({
            content: '❌ Failed to set user limit.',
            ephemeral: true
        });
    }
}

async function handleSetStatus(interaction, voiceChannel, tempChannel) {
    const modal = new ModalBuilder()
        .setCustomId(`set_status_${voiceChannel.id}`)
        .setTitle('Set Channel Status');

    const statusInput = new TextInputBuilder()
        .setCustomId('channel_status')
        .setLabel('Channel Status (for lobby info)')
        .setStyle(TextInputStyle.Short)
        .setMinLength(0)
        .setMaxLength(50)
        .setPlaceholder('e.g., "3 in lobby", "In game", or leave empty')
        .setValue(tempChannel.settings.customStatus || '')
        .setRequired(false);

    const firstActionRow = new ActionRowBuilder().addComponents(statusInput);
    modal.addComponents(firstActionRow);

    await interaction.showModal(modal);
}

async function handleSetStatusSubmit(interaction) {
    const channelId = interaction.customId.split('_')[2];
    const statusValue = interaction.fields.getTextInputValue('channel_status');
    
    const tempChannel = await TempChannel.findOne({ channelId: channelId });
    const voiceChannel = interaction.guild.channels.cache.get(channelId);

    if (!tempChannel || !voiceChannel) {
        return await interaction.reply({
            content: '❌ Channel not found.',
            ephemeral: true
        });
    }

    // Update status in database
    tempChannel.settings.customStatus = statusValue || null;
    await tempChannel.save();

    // Update channel name
    let newName;
    if (statusValue) {
        newName = `${tempChannel.originalName} • ${statusValue}`;
    } else {
        newName = tempChannel.originalName;
    }

    try {
        await voiceChannel.setName(newName);
        
        if (statusValue) {
            await interaction.reply({
                content: `✅ Channel status set to **${statusValue}**!`,
                ephemeral: true
            });
        } else {
            await interaction.reply({
                content: '✅ Channel status cleared!',
                ephemeral: true
            });
        }
    } catch (error) {
        await interaction.reply({
            content: '❌ Failed to update channel status.',
            ephemeral: true
        });
    }
}

async function handleLockChannel(interaction, voiceChannel, tempChannel) {
    const success = await channelManager.lockChannel(voiceChannel, tempChannel);
    
    if (success) {
        await interaction.reply({
            content: '🔒 Channel locked! Only allowed users can join.',
            ephemeral: true
        });
    } else {
        await interaction.reply({
            content: '❌ Failed to lock channel.',
            ephemeral: true
        });
    }
}

async function handleUnlockChannel(interaction, voiceChannel, tempChannel) {
    const success = await channelManager.unlockChannel(voiceChannel, tempChannel);
    
    if (success) {
        await interaction.reply({
            content: '🔓 Channel unlocked! Anyone can join.',
            ephemeral: true
        });
    } else {
        await interaction.reply({
            content: '❌ Failed to unlock channel.',
            ephemeral: true
        });
    }
}

async function handleGhostChannel(interaction, voiceChannel, tempChannel) {
    const success = await channelManager.ghostChannel(voiceChannel, tempChannel);
    
    if (success) {
        await interaction.reply({
            content: '👻 Channel is now hidden from other users!',
            ephemeral: true
        });
    } else {
        await interaction.reply({
            content: '❌ Failed to ghost channel.',
            ephemeral: true
        });
    }
}

async function handleUnghostChannel(interaction, voiceChannel, tempChannel) {
    const success = await channelManager.unghostChannel(voiceChannel, tempChannel);
    
    if (success) {
        await interaction.reply({
            content: '👁️ Channel is now visible to other users!',
            ephemeral: true
        });
    } else {
        await interaction.reply({
            content: '❌ Failed to unghost channel.',
            ephemeral: true
        });
    }
}

async function handleKickUser(interaction, voiceChannel, tempChannel) {
    const members = voiceChannel.members.filter(member => 
        member.id !== tempChannel.ownerId && 
        member.id !== interaction.guild.members.me.id
    );

    if (members.size === 0) {
        return await interaction.reply({
            content: '❌ No users to kick.',
            ephemeral: true
        });
    }

    const selectMenu = CustomButtonBuilder.createMemberSelectMenu(
        Array.from(members.values()), 
        'kick', 
        voiceChannel.id
    );

    await interaction.reply({
        content: '👢 Select a user to kick:',
        components: [selectMenu],
        ephemeral: true
    });
}

async function handleAllowUser(interaction, voiceChannel, tempChannel) {
    await interaction.reply({
        content: '✅ Use Discord\'s built-in permissions or mention a user to allow them.',
        ephemeral: true
    });
}

async function handleClaimChannel(interaction, voiceChannel, tempChannel) {
    // Check if original owner is still in the channel
    const originalOwner = voiceChannel.members.get(tempChannel.ownerId);
    
    if (originalOwner) {
        return await interaction.reply({
            content: '❌ The original owner is still in the channel.',
            ephemeral: true
        });
    }

    // Transfer ownership
    const success = await channelManager.transferOwnership(voiceChannel, interaction.member, tempChannel);
    
    if (success) {
        await interaction.reply({
            content: '👑 You are now the owner of this channel!',
            ephemeral: true
        });
    } else {
        await interaction.reply({
            content: '❌ Failed to claim channel.',
            ephemeral: true
        });
    }
}