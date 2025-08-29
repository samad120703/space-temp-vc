
const config = require('../config/config.js');
const CustomGame = require('../models/CustomGame.js');

class GameService {
    constructor() {
        this.supportedGames = [
            'League of Legends',
            'Valorant',
            'Counter-Strike 2',
            'Apex Legends',
            'Fortnite',
            'Overwatch 2',
            'Rocket League',
            'Call of Duty',
            'Minecraft',
            'Among Us',
            'Fall Guys',
            'PUBG',
            'Dota 2',
            'Rainbow Six Siege',
            'Destiny 2',
            'World of Warcraft',
            'Final Fantasy XIV',
            'Genshin Impact',
            'Lost Ark',
            'Dead by Daylight',
            'Phasmophobia',
            'Rust',
            'ARK: Survival Evolved',
            'Grand Theft Auto V',
            'Red Dead Redemption 2',
            'Roblox',
            'Peak',
            'Valorant',
            'R.E.P.O',
            'Euro Truck Simulator 2',
        ];

        this.gameAliases = {
            'lol': 'League of Legends',
            'league': 'League of Legends',
            'val': 'Valorant',
            'cs2': 'Counter-Strike 2',
            'csgo': 'Counter-Strike 2',
            'counter strike': 'Counter-Strike 2',
            'apex': 'Apex Legends',
            'fort': 'Fortnite',
            'fortnite battle royale': 'Fortnite',
            'ow2': 'Overwatch 2',
            'overwatch': 'Overwatch 2',
            'rl': 'Rocket League',
            'cod': 'Call of Duty',
            'call of duty modern warfare': 'Call of Duty',
            'warzone': 'Call of Duty',
            'mc': 'Minecraft',
            'among': 'Among Us',
            'fall': 'Fall Guys',
            'pubg battlegrounds': 'PUBG',
            'playerunknown\'s battlegrounds': 'PUBG',
            'dota': 'Dota 2',
            'r6': 'Rainbow Six Siege',
            'siege': 'Rainbow Six Siege',
            'rainbow six': 'Rainbow Six Siege',
            'destiny': 'Destiny 2',
            'wow': 'World of Warcraft',
            'ffxiv': 'Final Fantasy XIV',
            'ff14': 'Final Fantasy XIV',
            'genshin': 'Genshin Impact',
            'dbd': 'Dead by Daylight',
            'phasmo': 'Phasmophobia',
            'ark': 'ARK: Survival Evolved',
            'gta': 'Grand Theft Auto V',
            'gta5': 'Grand Theft Auto V',
            'rdr2': 'Red Dead Redemption 2'
        };

        this.lobbyGames = {
            'League of Legends': { hasLobby: true, maxSize: 5 },
            'Valorant': { hasLobby: true, maxSize: 5 },
            'Counter-Strike 2': { hasLobby: true, maxSize: 5 },
            'Apex Legends': { hasLobby: true, maxSize: 3 },
            'Overwatch 2': { hasLobby: true, maxSize: 6 },
            'Rocket League': { hasLobby: true, maxSize: 3 },
            'Call of Duty': { hasLobby: true, maxSize: 4 },
            'Among Us': { hasLobby: true, maxSize: 10 },
            'Fall Guys': { hasLobby: true, maxSize: 4 },
            'PUBG': { hasLobby: true, maxSize: 4 },
            'Dota 2': { hasLobby: true, maxSize: 5 },
            'Rainbow Six Siege': { hasLobby: true, maxSize: 5 },
            'Destiny 2': { hasLobby: true, maxSize: 6 },
            'Dead by Daylight': { hasLobby: true, maxSize: 4 },
            'Phasmophobia': { hasLobby: true, maxSize: 4 }
        };
    }

    async detectUserGame(member) {
        try {
            if (!member.presence || !member.presence.activities) {
                return null;
            }

            // Look for game activities
            const gameActivity = member.presence.activities.find(activity => 
                activity.type === 0 && // Playing activity
                activity.name && 
                activity.name !== 'Custom Status'
            );

            if (!gameActivity) {
                return null;
            }

            const gameName = this.normalizeGameName(gameActivity.name);
            if (!gameName) {
                return null;
            }

            // Get lobby information if available
            const lobbyInfo = await this.getLobbyInfo(member, gameName);

            return {
                name: gameName,
                originalName: gameActivity.name,
                lobbyInfo: lobbyInfo || { hasLobby: false }
            };

        } catch (error) {
            console.error('Error detecting user game:', error);
            return null;
        }
    }

    normalizeGameName(activityName) {
        if (!activityName) return null;

        const lowerName = activityName.toLowerCase();

        // Check direct aliases first
        if (this.gameAliases[lowerName]) {
            return this.gameAliases[lowerName];
        }

        // Check if it's a supported game (case insensitive)
        const supportedGame = this.supportedGames.find(game => 
            game.toLowerCase() === lowerName
        );

        if (supportedGame) {
            return supportedGame;
        }

        // Check for partial matches
        for (const [alias, gameName] of Object.entries(this.gameAliases)) {
            if (lowerName.includes(alias) || alias.includes(lowerName)) {
                return gameName;
            }
        }

        // Check supported games for partial matches
        const partialMatch = this.supportedGames.find(game => 
            lowerName.includes(game.toLowerCase()) || 
            game.toLowerCase().includes(lowerName)
        );

        if (partialMatch) {
            return partialMatch;
        }

        // If no match found, return the original name (cleaned up)
        return this.cleanGameName(activityName);
    }

    cleanGameName(name) {
        // Remove common suffixes and clean up the name
        return name
            .replace(/\s*\(.*?\)\s*/g, '') // Remove parentheses content
            .replace(/\s*-.*$/g, '') // Remove dash and everything after
            .replace(/\s+/g, ' ') // Normalize spaces
            .trim()
            .substring(0, 50); // Limit length
    }

    async getLobbyInfo(member, gameName) {
        try {
            if (!this.lobbyGames[gameName]) {
                return { hasLobby: false };
            }

            const gameConfig = this.lobbyGames[gameName];
            
            // Try to get lobby information from Rich Presence
            if (member.presence && member.presence.activities) {
                const gameActivity = member.presence.activities.find(activity => 
                    activity.type === 0 && 
                    this.normalizeGameName(activity.name) === gameName
                );

                if (gameActivity && gameActivity.party) {
                    const currentSize = gameActivity.party.size ? gameActivity.party.size[0] : 1;
                    const maxSize = gameActivity.party.size ? gameActivity.party.size[1] : gameConfig.maxSize;

                    return {
                        hasLobby: true,
                        lobbySize: currentSize,
                        maxLobbySize: maxSize,
                        isInGame: currentSize === maxSize
                    };
                }
            }

            // Default lobby info
            return {
                hasLobby: true,
                lobbySize: 1,
                maxLobbySize: gameConfig.maxSize,
                isInGame: false
            };

        } catch (error) {
            console.error('Error getting lobby info:', error);
            return { hasLobby: false };
        }
    }

    async getAvailableGames() {
        try {
            // Return all supported games
            return [...this.supportedGames].sort();
        } catch (error) {
            console.error('Error getting available games:', error);
            return [];
        }
    }

    async getCustomGames(guildId) {
        try {
            const customGames = await CustomGame.find({ guildId: guildId });
            return customGames.map(game => game.name);
        } catch (error) {
            console.error('Error getting custom games:', error);
            return [];
        }
    }

    async addCustomGame(guildId, gameName, addedBy, aliases = []) {
        try {
            const customGame = new CustomGame({
                guildId: guildId,
                name: gameName,
                aliases: aliases,
                addedBy: addedBy
            });

            await customGame.save();
            return true;
        } catch (error) {
            console.error('Error adding custom game:', error);
            return false;
        }
    }

    async removeCustomGame(guildId, gameName) {
        try {
            await CustomGame.deleteOne({ 
                guildId: guildId, 
                name: { $regex: new RegExp(`^${gameName}$`, 'i') }
            });
            return true;
        } catch (error) {
            console.error('Error removing custom game:', error);
            return false;
        }
    }

    async getAllGamesForGuild(guildId) {
        try {
            const customGames = await this.getCustomGames(guildId);
            const allGames = [...this.supportedGames, ...customGames];
            return allGames.sort();
        } catch (error) {
            console.error('Error getting all games for guild:', error);
            return this.supportedGames;
        }
    }

    isGameSupported(gameName) {
        const normalized = this.normalizeGameName(gameName);
        return this.supportedGames.includes(normalized) || this.gameAliases[gameName.toLowerCase()];
    }

    getGameInfo(gameName) {
        const normalized = this.normalizeGameName(gameName);
        return {
            name: normalized,
            hasLobby: !!this.lobbyGames[normalized],
            lobbyConfig: this.lobbyGames[normalized] || null
        };
    }

    async searchGames(query, guildId = null) {
        try {
            const allGames = guildId ? 
                await this.getAllGamesForGuild(guildId) : 
                this.supportedGames;

            const lowerQuery = query.toLowerCase();
            
            return allGames.filter(game => 
                game.toLowerCase().includes(lowerQuery)
            ).slice(0, 25); // Limit to 25 for Discord select menus

        } catch (error) {
            console.error('Error searching games:', error);
            return [];
        }
    }

    getGameEmoji(gameName) {
        const gameEmojis = {
            'League of Legends': '⚔️',
            'Valorant': '🎯',
            'Counter-Strike 2': '💥',
            'Apex Legends': '🏆',
            'Fortnite': '🏗️',
            'Overwatch 2': '🤖',
            'Rocket League': '⚽',
            'Call of Duty': '🔫',
            'Minecraft': '⛏️',
            'Among Us': '🚀',
            'Fall Guys': '🏃',
            'PUBG': '🎮',
            'Dota 2': '🗡️',
            'Rainbow Six Siege': '🏠',
            'Destiny 2': '🌟',
            'World of Warcraft': '🗺️',
            'Final Fantasy XIV': '⚔️',
            'Genshin Impact': '✨',
            'Lost Ark': '🗡️',
            'Dead by Daylight': '💀',
            'Phasmophobia': '👻',
            'Rust': '🔧',
            'ARK: Survival Evolved': '🦕',
            'Grand Theft Auto V': '🚗',
            'Red Dead Redemption 2': '🤠'
        };

        return gameEmojis[gameName] || '🎮';
    }
}

module.exports = new GameService();