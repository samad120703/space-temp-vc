
const { ActivityType } = require('discord.js');
const config = require('../config/config.js');
const CustomGame = require('../models/CustomGame.js');

class GameDetectionHandler {
    constructor() {
        this.gameCache = new Map();
        this.lobbyCache = new Map();
    }

    async detectGame(member) {
        try {
            if (!member.presence || !member.presence.activities) {
                return null;
            }

            // Find gaming activity
            const gameActivity = member.presence.activities.find(
                activity => activity.type === ActivityType.Playing
            );

            if (!gameActivity) {
                this.gameCache.delete(member.id);
                return null;
            }

            // Check if it's a supported game
            const detectedGame = await this.identifyGame(gameActivity.name, member.guild.id);
            
            if (detectedGame) {
                // Cache the game info
                this.gameCache.set(member.id, {
                    name: detectedGame.name,
                    activity: gameActivity,
                    detectedAt: Date.now()
                });

                // Extract lobby information if available
                const lobbyInfo = this.extractLobbyInfo(gameActivity, detectedGame);
                if (lobbyInfo) {
                    this.lobbyCache.set(member.id, lobbyInfo);
                }

                return {
                    name: detectedGame.name,
                    hasLobby: detectedGame.hasLobby,
                    lobbyInfo: lobbyInfo,
                    activity: gameActivity
                };
            }

            return null;

        } catch (error) {
            console.error('Game detection error:', error);
            return null;
        }
    }

    async identifyGame(activityName, guildId) {
        try {
            // Check built-in supported games first
            for (const [gameName, gameData] of Object.entries(config.supportedGames)) {
                if (this.matchesGame(activityName, gameData.aliases)) {
                    return {
                        name: gameName,
                        hasLobby: gameData.hasLobby,
                        source: 'builtin'
                    };
                }
            }

            // Check custom games for this guild
            const customGames = await CustomGame.find({ guildId: guildId });
            
            for (const customGame of customGames) {
                if (this.matchesGame(activityName, [customGame.name, ...customGame.aliases])) {
                    // Update usage statistics
                    customGame.usage.timesUsed += 1;
                    customGame.usage.lastUsed = new Date();
                    await customGame.save();

                    return {
                        name: customGame.name,
                        hasLobby: customGame.settings.hasLobby,
                        source: 'custom'
                    };
                }
            }

            return null;

        } catch (error) {
            console.error('Game identification error:', error);
            return null;
        }
    }

    matchesGame(activityName, aliases) {
        const normalizedActivity = activityName.toLowerCase().trim();
        
        return aliases.some(alias => {
            const normalizedAlias = alias.toLowerCase().trim();
            return normalizedActivity.includes(normalizedAlias) || 
                   normalizedAlias.includes(normalizedActivity);
        });
    }

    extractLobbyInfo(activity, gameData) {
        if (!gameData.hasLobby) return null;

        try {
            let lobbyInfo = {
                hasLobby: true,
                lobbySize: 1,
                maxLobbySize: 1,
                partyId: null,
                gameMode: null
            };

            // Extract party information from Rich Presence
            if (activity.party) {
                lobbyInfo.partyId = activity.party.id;
                
                if (activity.party.size) {
                    lobbyInfo.lobbySize = activity.party.size[0] || 1;
                    lobbyInfo.maxLobbySize = activity.party.size[1] || lobbyInfo.lobbySize;
                }
            }

            // Game-specific lobby extraction
            switch (gameData.name) {
                case 'League of Legends':
                    lobbyInfo = this.extractLeagueOfLegendsLobby(activity, lobbyInfo);
                    break;
                case 'Valorant':
                    lobbyInfo = this.extractValorantLobby(activity, lobbyInfo);
                    break;
                case 'Counter-Strike 2':
                    lobbyInfo = this.extractCS2Lobby(activity, lobbyInfo);
                    break;
                case 'Apex Legends':
                    lobbyInfo = this.extractApexLobby(activity, lobbyInfo);
                    break;
                default:
                    // Generic lobby extraction
                    break;
            }

            return lobbyInfo;

        } catch (error) {
            console.error('Lobby extraction error:', error);
            return {
                hasLobby: true,
                lobbySize: 1,
                maxLobbySize: 1
            };
        }
    }

    extractLeagueOfLegendsLobby(activity, lobbyInfo) {
        // League of Legends specific lobby parsing
        if (activity.state) {
            // Parse state for lobby information
            const stateText = activity.state.toLowerCase();
            
            if (stateText.includes('lobby')) {
                // Try to extract numbers from state
                const numbers = stateText.match(/\d+/g);
                if (numbers && numbers.length >= 2) {
                    lobbyInfo.lobbySize = parseInt(numbers[0]);
                    lobbyInfo.maxLobbySize = parseInt(numbers[1]);
                }
            }
        }

        if (activity.details) {
            lobbyInfo.gameMode = activity.details;
        }

        return lobbyInfo;
    }

    extractValorantLobby(activity, lobbyInfo) {
        // Valorant specific lobby parsing
        if (activity.state && activity.state.includes('Party')) {
            const partyMatch = activity.state.match(/Party \((\d+)\/(\d+)\)/);
            if (partyMatch) {
                lobbyInfo.lobbySize = parseInt(partyMatch[1]);
                lobbyInfo.maxLobbySize = parseInt(partyMatch[2]);
            }
        }

        return lobbyInfo;
    }

    extractCS2Lobby(activity, lobbyInfo) {
        // Counter-Strike 2 specific lobby parsing
        if (activity.state) {
            const lobbyMatch = activity.state.match(/(\d+)\/(\d+) players/i);
            if (lobbyMatch) {
                lobbyInfo.lobbySize = parseInt(lobbyMatch[1]);
                lobbyInfo.maxLobbySize = parseInt(lobbyMatch[2]);
            }
        }

        return lobbyInfo;
    }

    extractApexLobby(activity, lobbyInfo) {
        // Apex Legends specific lobby parsing
        if (activity.state && activity.state.includes('Squad')) {
            const squadMatch = activity.state.match(/Squad \((\d+)\/(\d+)\)/);
            if (squadMatch) {
                lobbyInfo.lobbySize = parseInt(squadMatch[1]);
                lobbyInfo.maxLobbySize = parseInt(squadMatch[2]);
            }
        }

        return lobbyInfo;
    }

    getCachedGame(memberId) {
        return this.gameCache.get(memberId);
    }

    getCachedLobby(memberId) {
        return this.lobbyCache.get(memberId);
    }

    clearCache(memberId) {
        this.gameCache.delete(memberId);
        this.lobbyCache.delete(memberId);
    }

    getStats() {
        return {
            gamesDetected: this.gameCache.size,
            lobbiesTracked: this.lobbyCache.size,
            supportedGames: Object.keys(config.supportedGames).length
        };
    }
}

module.exports = new GameDetectionHandler();
