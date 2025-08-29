
const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const Guild = require('../models/Guild.js');
const CustomGame = require('../models/CustomGame.js');
const { EmbedBuilder } = require('../utils/embedBuilder.js');
const config = require('../config/config.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('add_game_to_sp')
        .setDescription('Add a custom game to the special games list')
        .addStringOption(option =>
            option.setName('game_name')
                .setDescription('Name of the game to add')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('aliases')
                .setDescription('Alternative names for the game (comma separated)')
                .setRequired(false))
        .addBooleanOption(option =>
            option.setName('has_lobby')
                .setDescription('Does this game support lobby detection?')
                .setRequired(false))
        .addIntegerOption(option =>
            option.setName('max_lobby_size')
                .setDescription('Maximum lobby size for this game')
                .setMinValue(1)
                .setMaxValue(20)
                .setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

    async execute(interaction) {
        try {
            await interaction.deferReply();

            const gameName = interaction.options.getString('game_name');
            const aliasesString = interaction.options.getString('aliases') || '';
            const hasLobby = interaction.options.getBoolean('has_lobby') || false;
            const maxLobbySize = interaction.options.getInteger('max_lobby_size') || 0;

            // Parse aliases
            const aliases = aliasesString
                .split(',')
                .map(alias => alias.trim().toLowerCase())
                .filter(alias => alias.length > 0);

            // Check if game already exists
            const existingGame = await CustomGame.findOne({
                guildId: interaction.guild.id,
                $or: [
                    { name: { $regex: new RegExp(`^${gameName}$`, 'i') } },
                    { aliases: { $in: [gameName.toLowerCase()] } }
                ]
            });

            if (existingGame) {
                const errorEmbed = EmbedBuilder.createErrorEmbed(
                    'Game Already Exists',
                    `The game "${gameName}" or one of its aliases already exists in the custom games list.`
                );
                return await interaction.editReply({ embeds: [errorEmbed] });
            }

            // Create new custom game
            const customGame = new CustomGame({
                guildId: interaction.guild.id,
                name: gameName,
                aliases: aliases,
                addedBy: interaction.user.id,
                settings: {
                    hasLobby: hasLobby,
                    maxLobbySize: maxLobbySize,
                    icon: config.emojis.gaming
                }
            });

            await customGame.save();

            // Update guild data
            let guildData = await Guild.findOne({ guildId: interaction.guild.id });
            if (!guildData) {
                guildData = new Guild({ guildId: interaction.guild.id });
            }

            guildData.customGames.push({
                name: gameName,
                aliases: aliases,
                addedBy: interaction.user.id
            });

            await guildData.save();

            const embed = EmbedBuilder.createSuccessEmbed(
                'Custom Game Added!',
                `${config.emojis.gaming} **${gameName}** has been added to the special games list!\n\n` +
                `**Details:**\n` +
                `• **Aliases:** ${aliases.length > 0 ? aliases.join(', ') : 'None'}\n` +
                `• **Lobby Support:** ${hasLobby ? 'Yes' : 'No'}\n` +
                `• **Max Lobby Size:** ${maxLobbySize > 0 ? maxLobbySize : 'Unlimited'}\n` +
                `• **Added by:** ${interaction.user}\n\n` +
                `This game will now appear in the control panel's game selection menu!`
            );

            embed.setThumbnail(interaction.user.displayAvatarURL({ dynamic: true }));

            await interaction.editReply({ embeds: [embed] });

        } catch (error) {
            console.error('Add game command error:', error);
            
            const errorEmbed = EmbedBuilder.createErrorEmbed(
                'Failed to Add Game',
                'An error occurred while adding the custom game. Please try again.'
            );

            await interaction.editReply({ embeds: [errorEmbed] });
        }
    }
};