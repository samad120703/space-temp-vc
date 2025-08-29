
const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const Guild = require('../models/Guild.js');
const { EmbedBuilder } = require('../utils/embedBuilder.js');
const config = require('../config/config.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup')
        .setDescription('Setup the temporary voice channel system')
        .addChannelOption(option =>
            option.setName('category')
                .setDescription('Category where temp channels will be created')
                .addChannelTypes(ChannelType.GuildCategory)
                .setRequired(true))
        .addStringOption(option =>
            option.setName('channel_name')
                .setDescription('Name for the join-to-create channel')
                .setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        try {
            await interaction.deferReply();

            const category = interaction.options.getChannel('category');
            const channelName = interaction.options.getString('channel_name') || '🎮 Join to Create';

            // Check if setup already exists
            let guildData = await Guild.findOne({ guildId: interaction.guild.id });

            // Create join-to-create voice channel
            const joinToCreateChannel = await interaction.guild.channels.create({
                name: channelName,
                type: ChannelType.GuildVoice,
                parent: category.id,
                permissionOverwrites: [
                    {
                        id: interaction.guild.roles.everyone.id,
                        allow: [PermissionFlagsBits.Connect, PermissionFlagsBits.ViewChannel],
                        deny: [PermissionFlagsBits.Speak]
                    }
                ]
            });

            if (guildData) {
                // Update existing setup
                guildData.joinToCreateChannelId = joinToCreateChannel.id;
                guildData.categoryId = category.id;
                await guildData.save();
            } else {
                // Create new setup
                guildData = new Guild({
                    guildId: interaction.guild.id,
                    joinToCreateChannelId: joinToCreateChannel.id,
                    categoryId: category.id
                });
                await guildData.save();
            }

            const embed = EmbedBuilder.createSuccessEmbed(
                'Setup Complete!',
                `✅ Temporary voice channel system has been set up successfully!\n\n` +
                `**Join-to-Create Channel:** ${joinToCreateChannel}\n` +
                `**Category:** ${category.name}\n\n` +
                `**Features:**\n` +
                `${config.emojis.gaming} Auto game detection\n` +
                `${config.emojis.voice} Custom control panels\n` +
                `${config.emojis.lobby} Lobby status integration\n` +
                `${config.emojis.settings} Advanced channel management\n\n` +
                `Users can now join the channel to create their own temporary voice channels!`
            );

            embed.setThumbnail(interaction.guild.iconURL({ dynamic: true }));
            embed.setFooter({ 
                text: `Setup by ${interaction.user.tag}`, 
                iconURL: interaction.user.displayAvatarURL({ dynamic: true }) 
            });

            await interaction.editReply({ embeds: [embed] });

        } catch (error) {
            console.error('Setup command error:', error);
            
            const errorEmbed = EmbedBuilder.createErrorEmbed(
                'Setup Failed',
                'An error occurred while setting up the system. Please check my permissions and try again.'
            );

            await interaction.editReply({ embeds: [errorEmbed] });
        }
    }
};