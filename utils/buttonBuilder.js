
const { ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder } = require('discord.js');
const config = require('../config/config.js');

class CustomButtonBuilder {
    static createControlPanelButtons(channelId) {
        const row1 = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId(`setgame_${channelId}`)
                    .setLabel('Set Game')
                    .setEmoji(config.emojis.gaming)
                    .setStyle(ButtonStyle.Primary),
                new ButtonBuilder()
                    .setCustomId(`setlimit_${channelId}`)
                    .setLabel('Set Limit')
                    .setEmoji(config.emojis.limit)
                    .setStyle(ButtonStyle.Secondary),
                new ButtonBuilder()
                    .setCustomId(`lock_${channelId}`)
                    .setLabel('Lock')
                    .setEmoji(config.emojis.lock)
                    .setStyle(ButtonStyle.Danger),
                new ButtonBuilder()
                    .setCustomId(`unlock_${channelId}`)
                    .setLabel('Unlock')
                    .setEmoji(config.emojis.unlock)
                    .setStyle(ButtonStyle.Success)
            );

        const row2 = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId(`ghost_${channelId}`)
                    .setLabel('Ghost')
                    .setEmoji(config.emojis.ghost)
                    .setStyle(ButtonStyle.Secondary),
                new ButtonBuilder()
                    .setCustomId(`unghost_${channelId}`)
                    .setLabel('Unghost')
                    .setEmoji(config.emojis.visible)
                    .setStyle(ButtonStyle.Secondary),
                new ButtonBuilder()
                    .setCustomId(`kick_${channelId}`)
                    .setLabel('Kick User')
                    .setEmoji(config.emojis.kick)
                    .setStyle(ButtonStyle.Danger),
                new ButtonBuilder()
                    .setCustomId(`allow_${channelId}`)
                    .setLabel('Allow User')
                    .setEmoji(config.emojis.allow)
                    .setStyle(ButtonStyle.Success)
            );

        const row3 = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId(`setstatus_${channelId}`)
                    .setLabel('Set Status')
                    .setEmoji(config.emojis.status)
                    .setStyle(ButtonStyle.Secondary),
                new ButtonBuilder()
                    .setCustomId(`claim_${channelId}`)
                    .setLabel('Claim')
                    .setEmoji(config.emojis.claim)
                    .setStyle(ButtonStyle.Primary)
            );

        return [row1, row2, row3];
    }

    static createGameSelectMenu(games, channelId) {
        const options = games.slice(0, 25).map(game => ({
            label: game,
            value: `game_${channelId}_${game.toLowerCase().replace(/\s+/g, '_')}`,
            emoji: config.emojis.gaming
        }));

        const selectMenu = new StringSelectMenuBuilder()
            .setCustomId(`gameselect_${channelId}`)
            .setPlaceholder('Choose a game to rename your channel')
            .addOptions(options);

        return new ActionRowBuilder().addComponents(selectMenu);
    }

    static createMemberSelectMenu(members, action, channelId) {
        const options = members.slice(0, 25).map(member => ({
            label: member.displayName,
            value: `${action}_${channelId}_${member.id}`,
            description: member.user.tag,
            emoji: config.emojis.users
        }));

        const selectMenu = new StringSelectMenuBuilder()
            .setCustomId(`memberselect_${channelId}`)
            .setPlaceholder(`Select a member to ${action}`)
            .addOptions(options);

        return new ActionRowBuilder().addComponents(selectMenu);
    }

    static createConfirmationButtons(action, channelId, targetId = null) {
        const confirmId = targetId ? 
            `confirm_${action}_${channelId}_${targetId}` : 
            `confirm_${action}_${channelId}`;
        
        const cancelId = targetId ? 
            `cancel_${action}_${channelId}_${targetId}` : 
            `cancel_${action}_${channelId}`;

        return new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId(confirmId)
                    .setLabel('Confirm')
                    .setEmoji('✅')
                    .setStyle(ButtonStyle.Success),
                new ButtonBuilder()
                    .setCustomId(cancelId)
                    .setLabel('Cancel')
                    .setEmoji('❌')
                    .setStyle(ButtonStyle.Danger)
            );
    }

    static createPaginationButtons(currentPage, totalPages, baseId) {
        const row = new ActionRowBuilder();

        // Previous button
        row.addComponents(
            new ButtonBuilder()
                .setCustomId(`${baseId}_prev_${currentPage}`)
                .setLabel('Previous')
                .setEmoji('⬅️')
                .setStyle(ButtonStyle.Secondary)
                .setDisabled(currentPage <= 1)
        );

        // Page indicator
        row.addComponents(
            new ButtonBuilder()
                .setCustomId(`${baseId}_page_${currentPage}`)
                .setLabel(`${currentPage}/${totalPages}`)
                .setStyle(ButtonStyle.Secondary)
                .setDisabled(true)
        );

        // Next button
        row.addComponents(
            new ButtonBuilder()
                .setCustomId(`${baseId}_next_${currentPage}`)
                .setLabel('Next')
                .setEmoji('➡️')
                .setStyle(ButtonStyle.Secondary)
                .setDisabled(currentPage >= totalPages)
        );

        return row;
    }

    static createQuickActionButtons(channelId) {
        return new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId(`quicklock_${channelId}`)
                    .setLabel('Quick Lock')
                    .setEmoji(config.emojis.lock)
                    .setStyle(ButtonStyle.Danger),
                new ButtonBuilder()
                    .setCustomId(`quickghost_${channelId}`)
                    .setLabel('Quick Ghost')
                    .setEmoji(config.emojis.ghost)
                    .setStyle(ButtonStyle.Secondary),
                new ButtonBuilder()
                    .setCustomId(`quicklimit_${channelId}`)
                    .setLabel('Quick Limit')
                    .setEmoji(config.emojis.limit)
                    .setStyle(ButtonStyle.Primary)
            );
    }

    static createSetupButtons() {
        return new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId('setup_start')
                    .setLabel('Start Setup')
                    .setEmoji('🚀')
                    .setStyle(ButtonStyle.Success),
                new ButtonBuilder()
                    .setCustomId('setup_help')
                    .setLabel('Help')
                    .setEmoji('❓')
                    .setStyle(ButtonStyle.Secondary)
            );
    }
}

module.exports = { ButtonBuilder: CustomButtonBuilder };