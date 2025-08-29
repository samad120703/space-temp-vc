
const mongoose = require('mongoose');

const customGameSchema = new mongoose.Schema({
    guildId: {
        type: String,
        required: true
    },
    name: {
        type: String,
        required: true
    },
    aliases: [{
        type: String,
        lowercase: true
    }],
    addedBy: {
        type: String,
        required: true
    },
    settings: {
        hasLobby: {
            type: Boolean,
            default: false
        },
        maxLobbySize: {
            type: Number,
            default: 0
        },
        icon: {
            type: String,
            default: '🎮'
        }
    },
    usage: {
        timesUsed: {
            type: Number,
            default: 0
        },
        lastUsed: {
            type: Date,
            default: null
        }
    }
}, {
    timestamps: true
});

// Compound index for guild and game name
customGameSchema.index({ guildId: 1, name: 1 }, { unique: true });
customGameSchema.index({ guildId: 1, aliases: 1 });

module.exports = mongoose.model('CustomGame', customGameSchema);