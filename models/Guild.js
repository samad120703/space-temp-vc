
const mongoose = require('mongoose');

const guildSchema = new mongoose.Schema({
    guildId: {
        type: String,
        required: true,
        unique: true
    },
    joinToCreateChannelId: {
        type: String,
        default: null
    },
    categoryId: {
        type: String,
        default: null
    },
    settings: {
        autoDeleteEmpty: {
            type: Boolean,
            default: true
        },
        maxChannelsPerUser: {
            type: Number,
            default: 3
        },
        defaultChannelLimit: {
            type: Number,
            default: 0
        },
        allowGameDetection: {
            type: Boolean,
            default: true
        },
        requireGameForAutoName: {
            type: Boolean,
            default: true
        }
    },
    customGames: [{
        name: String,
        aliases: [String],
        addedBy: String,
        addedAt: {
            type: Date,
            default: Date.now
        }
    }],
    tempChannels: [{
        channelId: String,
        textChannelId: String,
        ownerId: String,
        createdAt: {
            type: Date,
            default: Date.now
        },
        gameName: String,
        isLocked: {
            type: Boolean,
            default: false
        },
        isGhost: {
            type: Boolean,
            default: false
        },
        userLimit: {
            type: Number,
            default: 0
        },
        allowedUsers: [String],
        bannedUsers: [String]
    }]
}, {
    timestamps: true
});

// Indexes for better performance
guildSchema.index({ guildId: 1 });
guildSchema.index({ 'tempChannels.channelId': 1 });
guildSchema.index({ 'tempChannels.ownerId': 1 });

module.exports = mongoose.model('Guild', guildSchema);