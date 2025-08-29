
const mongoose = require('mongoose');

const tempChannelSchema = new mongoose.Schema({
    channelId: {
        type: String,
        required: true,
        unique: true
    },
    textChannelId: {
        type: String,
        default: null
    },
    guildId: {
        type: String,
        required: true
    },
    ownerId: {
        type: String,
        required: true
    },
    gameName: {
        type: String,
        default: null
    },
    originalName: {
        type: String,
        required: true
    },
    controlPanelMessageId: {
        type: String,
        default: null
    },
    controlPanelChannelId: {
        type: String,
        default: null
    },
    settings: {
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
        customStatus: {
            type: String,
            default: null
        }
    },
    permissions: {
        allowedUsers: {
            type: [String],
            default: []
        },
        bannedUsers: {
            type: [String],
            default: []
        }
    },
    activity: {
        lastActivity: {
            type: Date,
            default: Date.now
        },
        memberCount: {
            type: Number,
            default: 0
        },
        lobbyInfo: {
            hasLobby: {
                type: Boolean,
                default: false
            },
            lobbySize: {
                type: Number,
                default: 0
            },
            maxLobbySize: {
                type: Number,
                default: 0
            }
        }
    }
}, {
    timestamps: true
});

// Indexes
tempChannelSchema.index({ channelId: 1 });
tempChannelSchema.index({ guildId: 1 });
tempChannelSchema.index({ ownerId: 1 });
tempChannelSchema.index({ createdAt: 1 });

// Auto-cleanup old channels (24 hours)
tempChannelSchema.index({ 'activity.lastActivity': 1 }, { expireAfterSeconds: 86400 });

module.exports = mongoose.model('TempChannel', tempChannelSchema);

