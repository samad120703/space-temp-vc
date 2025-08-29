module.exports = {
    // Bot settings
    prefix: process.env.PREFIX || '!',
    ownerId: process.env.OWNER_ID,
    
    // Colors for embeds
    colors: {
        primary: '#7289DA',
        success: '#43B581',
        warning: '#FAA61A',
        error: '#F04747',
        gaming: '#9146FF',
        lobby: '#00D166'
    },
    
    // Emojis
    emojis: {
        gaming: '🎮',
        voice: '🔊',
        lock: '🔒',
        unlock: '🔓',
        crown: '👑',
        settings: '⚙️',
        users: '👥',
        ghost: '👻',
        visible: '👁️',
        kick: '👢',
        allow: '✅',
        limit: '🔢',
        status: '📊',
        claim: '🏆'
    },
    
    // Supported games with lobby detection
    supportedGames: {
        'League of Legends': {
            name: 'League of Legends',
            hasLobby: true,
            aliases: ['league', 'lol', 'League of Legends']
        },
        'Valorant': {
            name: 'Valorant',
            hasLobby: true,
            aliases: ['valorant', 'val']
        },
        'Counter-Strike 2': {
            name: 'Counter-Strike 2',
            hasLobby: true,
            aliases: ['cs2', 'counter-strike', 'csgo']
        },
        'Apex Legends': {
            name: 'Apex Legends',
            hasLobby: true,
            aliases: ['apex', 'apex legends']
        },
        'Overwatch 2': {
            name: 'Overwatch 2',
            hasLobby: true,
            aliases: ['overwatch', 'ow2', 'ow']
        },
        'Fortnite': {
            name: 'Fortnite',
            hasLobby: true,
            aliases: ['fortnite', 'fn']
        },
        'Rocket League': {
            name: 'Rocket League',
            hasLobby: true,
            aliases: ['rocket league', 'rl']
        },
        'Call of Duty': {
            name: 'Call of Duty',
            hasLobby: true,
            aliases: ['cod', 'call of duty', 'warzone']
        }
    },
    
    // Channel settings
    channelSettings: {
        maxNameLength: 50,
        maxUserLimit: 99,
        defaultLimit: 0,
        cleanupDelay: 5000, // 5 seconds
        inactivityTimeout: 300000 // 5 minutes
    },
    
    // GIF URLs for embeds
    gifs: {
        controlPanel: 'https://cdn.discordapp.com/attachments/your_channel/control_panel.gif',
        gaming: 'https://cdn.discordapp.com/attachments/your_channel/gaming.gif',
        lobby: 'https://cdn.discordapp.com/attachments/your_channel/lobby.gif'
    }
};