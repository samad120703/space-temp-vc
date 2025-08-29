
const { SlashCommandBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } = require('discord.js');
const Guild = require('../models/Guild.js');
const { createChannelWithCustomName } = require('../events/voiceStateUpdate.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('create_channel')
        .setDescription('Create a custom voice channel'),
    
    async execute(interaction) {
        try {
            // Check if user is in join-to-create channel
            const guildData = await Guild.findOne({ guildId: interaction.guild.id });
            if (!guildData || !guildData.joinToCreateChannelId) {
                return await interaction.reply({
                    content: '❌ Voice channel system is not set up on this server.',
                    ephemeral: true
                });
            }

            const member = interaction.member;
            if (!member.voice.channelId || member.voice.channelId !== guildData.joinToCreateChannelId) {
                return await interaction.reply({
                    content: `❌ You must be in the <#${guildData.joinToCreateChannelId}> channel to create a voice channel.`,
                    ephemeral: true
                });
            }

            // Show modal for channel name
            const modal = new ModalBuilder()
                .setCustomId(`create_channel_modal_${member.id}`)
                .setTitle('Create Voice Channel');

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

        } catch (error) {
            console.error('Error in create_channel command:', error);
            await interaction.reply({
                content: '❌ An error occurred while creating the channel.',
                ephemeral: true
            });
        }
    }
};