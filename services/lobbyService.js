
const { ActivityType } = require('discord.js');
const TempChannel = require('../models/TempChannel.js');
const gameService = require('./gameService.js');
const channelManager = require('./channelManager.js');
const config = require('../config/config.js');

class LobbyService {
    constructor() {
        this.lobbyTracking = new Map();
        this.updateInterval = null;
        this.startLobbyTracking();
    }

    async trackUserLobby(member, tempChannelId) {
        try {
            const tempChannel = await TempChannel.findOne({ channelId: tempChannelId });
            if (!tempChannel || !tempChannel.gameName) return;

            const lobbyInfo = await gameService.getLobbyInfo(member, tempChannel.gameName);
            
            if (lobbyInfo && lobbyInfo.hasLobby) {
                this.lobbyTracking.set(member.id, {
                    channelId: tempChannelId,
                    lobbyInfo: lobbyInfo,
                    lastUpdate: Date.now()
                });

                // Update channel status
                await this.updateChannelLobbyStatus(tempChannelId, lobbyInfo);
                
                return lobbyInfo;
            }

            return null;
        } catch (error) {
            console.error('Lobby tracking error:', error);
            return null;
        }
    }

    async updateChannelLobbyStatus(channelId, lobbyInfo) {
        try {
            const tempChannel = await TempChannel.findOne({ channelId: channelId });
            if (!tempChannel) return;

            // Update database
            tempChannel.activity.lobbyInfo = {
                hasLobby: lobbyInfo.hasLobby,
                lobbySize: lobbyInfo.lobbySize,
                maxLobbySize: lobbyInfo.maxLobbySize
            };

            // Set custom status based on lobby
            const statusText = `${lobbyInfo.lobbySize} in lobby`;
            tempChannel.settings.customStatus = statusText;

            await tempChannel.save();

            // Update text channel topic
            const guild = global.client?.guilds.cache.get(tempChannel.guildId);
            if (guild) {
                const textChannel = guild.channels.cache.get(tempChannel.textChannelId);
                if (textChannel) {
                    await textChannel.setTopic(`${tempChannel.originalName} • ${statusText}`);
                }

                // Update voice channel name if needed
                const voiceChannel = guild.channels.cache.get(channelId);
                if (voiceChannel && lobbyInfo.lobbySize > 1) {
                    const newName = `${tempChannel.originalName} (${lobbyInfo.lobbySize})`;
                    if (voiceChannel.name !== newName) {
                        await voiceChannel.setName(newName);
                    }
                }
            }

        } catch (error) {
            console.error('Update channel lobby status error:', error);
        }
    }

    async handleLobbyChange(member, oldLobby, newLobby) {
        try {
            const tracking = this.lobbyTracking.get(member.id);
            if (!tracking) return;

            // Check if lobby size changed significantly
            if (!oldLobby || oldLobby.lobbySize !== newLobby.lobbySize) {
                await this.updateChannelLobbyStatus(tracking.channelId, newLobby);
                
                // Send notification to text channel
                await this.sendLobbyNotification(tracking.channelId, member, oldLobby, newLobby);
            }

            // Update tracking
            tracking.lobbyInfo = newLobby;
            tracking.lastUpdate = Date.now();

        } catch (error) {
            console.error('Handle lobby change error:', error);
        }
    }

    async sendLobbyNotification(channelId, member, oldLobby, newLobby) {
        try {
            const tempChannel = await TempChannel.findOne({ channelId: channelId });
            if (!tempChannel) return;

            const guild = global.client?.guilds.cache.get(tempChannel.guildId);
            if (!guild) return;

            const textChannel = guild.channels.cache.get(tempChannel.textChannelId);
            if (!textChannel) return;

            let message = '';
            
            if (!oldLobby) {
                message = `🎮 ${member} joined a **${tempChannel.gameName}** lobby (${newLobby.lobbySize}/${newLobby.maxLobbySize})`;
            } else if (newLobby.lobbySize > oldLobby.lobbySize) {
                message = `➕ Someone joined the lobby! (${newLobby.lobbySize}/${newLobby.maxLobbySize})`;
            } else if (newLobby.lobbySize < oldLobby.lobbySize) {
                message = `➖ Someone left the lobby (${newLobby.lobbySize}/${newLobby.maxLobbySize})`;
            }

            if (message) {
                await textChannel.send({
                    content: message,
                    allowedMentions: { parse: [] }
                });
            }

        } catch (error) {
            console.error('Send lobby notification error:', error);
        }
    }

    async getLobbyMembers(channelId) {
        try {
            const tempChannel = await TempChannel.findOne({ channelId: channelId });
            if (!tempChannel) return [];

            const guild = global.client?.guilds.cache.get(tempChannel.guildId);
            if (!guild) return [];

            const voiceChannel = guild.channels.cache.get(channelId);
            if (!voiceChannel) return [];

            const lobbyMembers = [];

            for (const [memberId, member] of voiceChannel.members) {
                const lobbyInfo = await gameService.getLobbyInfo(member, tempChannel.gameName);
                
                lobbyMembers.push({
                    member: member,
                    lobbyInfo: lobbyInfo,
                    inSameLobby: lobbyInfo && lobbyInfo.partyId === tempChannel.activity.lobbyInfo?.partyId
                });
            }

            return lobbyMembers;
        } catch (error) {
            console.error('Get lobby members error:', error);
            return [];
        }
    }

    async syncLobbyWithChannel(channelId) {
        try {
            const lobbyMembers = await this.getLobbyMembers(channelId);
            const tempChannel = await TempChannel.findOne({ channelId: channelId });
            
            if (!tempChannel || lobbyMembers.length === 0) return;

            // Find the primary lobby (most members)
            const lobbies = new Map();
            
            for (const memberData of lobbyMembers) {
                if (memberData.lobbyInfo && memberData.lobbyInfo.partyId) {
                    const partyId = memberData.lobbyInfo.partyId;
                    if (!lobbies.has(partyId)) {
                        lobbies.set(partyId, {
                            partyId: partyId,
                            members: [],
                            lobbyInfo: memberData.lobbyInfo
                        });
                    }
                    lobbies.get(partyId).members.push(memberData.member);
                }
            }

            // Use the largest lobby as the channel's lobby
            let primaryLobby = null;
            let maxMembers = 0;

            for (const lobby of lobbies.values()) {
                if (lobby.members.length > maxMembers) {
                    maxMembers = lobby.members.length;
                    primaryLobby = lobby;
                }
            }

            if (primaryLobby) {
                await this.updateChannelLobbyStatus(channelId, primaryLobby.lobbyInfo);
            }

        } catch (error) {
            console.error('Sync lobby with channel error:', error);
        }
    }

    startLobbyTracking() {
        // Update lobby information every 30 seconds
        this.updateInterval = setInterval(async () => {
            await this.updateAllLobbies();
        }, 30000);
    }

    async updateAllLobbies() {
        try {
            const now = Date.now();
            const staleThreshold = 5 * 60 * 1000; // 5 minutes

            for (const [memberId, tracking] of this.lobbyTracking.entries()) {
                // Remove stale tracking
                if (now - tracking.lastUpdate > staleThreshold) {
                    this.lobbyTracking.delete(memberId);
                    continue;
                }

                // Update lobby info
                const guild = global.client?.guilds.cache.get(tracking.guildId);
                if (!guild) continue;

                const member = guild.members.cache.get(memberId);
                if (!member) continue;

                const tempChannel = await TempChannel.findOne({ channelId: tracking.channelId });
                if (!tempChannel) continue;

                const newLobbyInfo = await gameService.getLobbyInfo(member, tempChannel.gameName);
                
                if (newLobbyInfo) {
                    const oldLobbyInfo = tracking.lobbyInfo;
                    await this.handleLobbyChange(member, oldLobbyInfo, newLobbyInfo);
                }
            }
        } catch (error) {
            console.error('Update all lobbies error:', error);
        }
    }

    stopLobbyTracking() {
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
            this.updateInterval = null;
        }
    }

    removeLobbyTracking(memberId) {
        this.lobbyTracking.delete(memberId);
    }

    async handleMemberLeave(member, channelId) {
        try {
            this.removeLobbyTracking(member.id);
            
            // Update channel lobby status
            await this.syncLobbyWithChannel(channelId);
            
        } catch (error) {
            console.error('Handle member leave error:', error);
        }
    }

    async handleMemberJoin(member, channelId) {
        try {
            // Start tracking this member's lobby
            await this.trackUserLobby(member, channelId);
            
            // Sync channel with all lobbies
            await this.syncLobbyWithChannel(channelId);
            
        } catch (error) {
            console.error('Handle member join error:', error);
        }
    }

    getStats() {
        return {
            activeLobbies: this.lobbyTracking.size,
            trackingEnabled: this.updateInterval !== null
        };
    }
}

module.exports = new LobbyService();