
const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const config = require('../config/config.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('help')
        .setDescription('Show help information about the bot'),

    async execute(interaction) {
        const embed = new EmbedBuilder()
            .setColor(config.colors.primary)
            .setTitle(`${config.emojis.settings} TempVC Bot - Help Guide`)
            .setDescription('**Advanced Discord Bot for Temporary Voice Channels with Game Detection**')
            .setThumbnail(interaction.client.user.displayAvatarURL({ dynamic: true }))
            .addFields(
                {
                    name: `${config.emojis.voice} How It Works`,
                    value: '• Join the "Join to Create" channel\n' +
                           '• Bot detects your game automatically\n' +
                           '• Creates a VC named after your game\n' +
                           '• If no game detected, you choose the name\n' +
                           '• Get your own control panel in the VC chat',
                    inline: false
                },
                {
                    name: `${config.emojis.gaming} Supported Games`,
                    value: '• League of Legends (with lobby status)\n' +
                           '• Valorant (with lobby status)\n' +
                           '• Counter-Strike 2\n' +
                           '• Apex Legends\n' +
                           '• Overwatch 2\n' +
                           '• Fortnite\n' +
                           '• Rocket League\n' +
                           '• Call of Duty\n' +
                           '• + Custom games via `/add_game_to_sp`',
                    inline: false
                },
                {
                    name: `${config.emojis.settings} Control Panel Features`,
                    value: '• **Set Game:** Change VC name to custom games\n' +
                           '• **Set Limit:** Control max users (0-99)\n' +
                           '• **Lock/Unlock:** Prevent new users joining\n' +
                           '• **Ghost/Unghost:** Hide/show channel\n' +
                           '• **Kick User:** Remove specific members\n' +
                           '• **Allow User:** Whitelist specific members\n' +
                           '• **Set Status:** Custom status message\n' +
                           '• **Claim:** Take ownership of abandoned VC',
                    inline: false
                },
                {
                    name: `${config.emojis.lobby} Lobby Integration`,
                    value: 'For supported games, the bot shows:\n' +
                           '• Current lobby member count\n' +
                           '• "X in lobby" status\n' +
                           '• Real-time lobby updates\n' +
                           '• Party status synchronization',
                    inline: false
                },
                {
                    name: `${config.emojis.crown} Admin Commands`,
                    value: '• `/setup` - Initial bot setup\n' +
                           '• `/add_game_to_sp` - Add custom games\n' +
                           '• `/help` - Show this help menu',
                    inline: false
                }
            )
            .setFooter({ 
                text: `${interaction.guild.name} • TempVC Bot v2.0`, 
                iconURL: interaction.guild.iconURL({ dynamic: true }) 
            })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};