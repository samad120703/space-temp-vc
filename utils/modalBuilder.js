
const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } = require('discord.js');

class CustomModalBuilder {
    static createSetLimitModal(channelId) {
        const modal = new ModalBuilder()
            .setCustomId(`setlimit_${channelId}`)
            .setTitle('Set User Limit');

        const limitInput = new TextInputBuilder()
            .setCustomId('limit')
            .setLabel('User Limit (0 for unlimited)')
            .setStyle(TextInputStyle.Short)
            .setMinLength(1)
            .setMaxLength(2)
            .setPlaceholder('Enter a number between 0-99')
            .setRequired(true);

        const firstActionRow = new ActionRowBuilder().addComponents(limitInput);
        modal.addComponents(firstActionRow);

        return modal;
    }

    static createAllowUserModal(channelId) {
        const modal = new ModalBuilder()
            .setCustomId(`allowuser_${channelId}`)
            .setTitle('Allow User');

        const userInput = new TextInputBuilder()
            .setCustomId('user')
            .setLabel('User to Allow')
            .setStyle(TextInputStyle.Short)
            .setMinLength(1)
            .setMaxLength(100)
            .setPlaceholder('@username, User ID, or username')
            .setRequired(true);

        const firstActionRow = new ActionRowBuilder().addComponents(userInput);
        modal.addComponents(firstActionRow);

        return modal;
    }

    static createSetStatusModal(channelId) {
        const modal = new ModalBuilder()
            .setCustomId(`setstatus_${channelId}`)
            .setTitle('Set Channel Status');

        const statusInput = new TextInputBuilder()
            .setCustomId('status')
            .setLabel('Custom Status')
            .setStyle(TextInputStyle.Short)
            .setMinLength(1)
            .setMaxLength(100)
            .setPlaceholder('Enter custom status message')
            .setRequired(true);

        const firstActionRow = new ActionRowBuilder().addComponents(statusInput);
        modal.addComponents(firstActionRow);

        return modal;
    }

    static createCustomNameModal(channelId) {
        const modal = new ModalBuilder()
            .setCustomId(`customname_${channelId}`)
            .setTitle('Name Your Channel');

        const nameInput = new TextInputBuilder()
            .setCustomId('name')
            .setLabel('Channel Name')
            .setStyle(TextInputStyle.Short)
            .setMinLength(1)
            .setMaxLength(50)
            .setPlaceholder('Enter your channel name')
            .setRequired(true);

        const firstActionRow = new ActionRowBuilder().addComponents(nameInput);
        modal.addComponents(firstActionRow);

        return modal;
    }

    static createKickReasonModal(channelId, userId) {
        const modal = new ModalBuilder()
            .setCustomId(`kickreason_${channelId}_${userId}`)
            .setTitle('Kick User');

        const reasonInput = new TextInputBuilder()
            .setCustomId('reason')
            .setLabel('Reason (Optional)')
            .setStyle(TextInputStyle.Paragraph)
            .setMinLength(0)
            .setMaxLength(500)
            .setPlaceholder('Enter reason for kicking this user')
            .setRequired(false);

        const firstActionRow = new ActionRowBuilder().addComponents(reasonInput);
        modal.addComponents(firstActionRow);

        return modal;
    }

    static createReportModal(channelId) {
        const modal = new ModalBuilder()
            .setCustomId(`report_${channelId}`)
            .setTitle('Report Issue');

        const issueInput = new TextInputBuilder()
            .setCustomId('issue')
            .setLabel('Issue Description')
            .setStyle(TextInputStyle.Paragraph)
            .setMinLength(10)
            .setMaxLength(1000)
            .setPlaceholder('Describe the issue you are experiencing')
            .setRequired(true);

        const stepsInput = new TextInputBuilder()
            .setCustomId('steps')
            .setLabel('Steps to Reproduce (Optional)')
            .setStyle(TextInputStyle.Paragraph)
            .setMinLength(0)
            .setMaxLength(500)
            .setPlaceholder('How can we reproduce this issue?')
            .setRequired(false);

        const firstActionRow = new ActionRowBuilder().addComponents(issueInput);
        const secondActionRow = new ActionRowBuilder().addComponents(stepsInput);
        
        modal.addComponents(firstActionRow, secondActionRow);

        return modal;
    }

    static createFeedbackModal() {
        const modal = new ModalBuilder()
            .setCustomId('feedback')
            .setTitle('Bot Feedback');

        const feedbackInput = new TextInputBuilder()
            .setCustomId('feedback')
            .setLabel('Your Feedback')
            .setStyle(TextInputStyle.Paragraph)
            .setMinLength(10)
            .setMaxLength(1000)
            .setPlaceholder('Tell us what you think about the bot!')
            .setRequired(true);

        const ratingInput = new TextInputBuilder()
            .setCustomId('rating')
            .setLabel('Rating (1-10)')
            .setStyle(TextInputStyle.Short)
            .setMinLength(1)
            .setMaxLength(2)
            .setPlaceholder('Rate the bot from 1 to 10')
            .setRequired(false);

        const firstActionRow = new ActionRowBuilder().addComponents(feedbackInput);
        const secondActionRow = new ActionRowBuilder().addComponents(ratingInput);
        
        modal.addComponents(firstActionRow, secondActionRow);

        return modal;
    }
}

module.exports = { ModalBuilder: CustomModalBuilder };