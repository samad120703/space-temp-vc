

# Discord TempVC Bot v2.0

An advanced Discord bot for creating temporary voice channels with automatic game detection, lobby integration, and comprehensive management features.

## 🎮 Features

### Core Functionality
- **Join-to-Create System**: Users join a designated channel to automatically create their own temporary voice channel
- **Automatic Game Detection**: Detects games via Discord Rich Presence and names channels accordingly
- **Lobby Integration**: Shows real-time lobby status for supported games (League of Legends, Valorant, etc.)
- **Custom Control Panel**: Each channel gets a dedicated text chat with management buttons

### Advanced Management
- **Channel Controls**: Lock/unlock, ghost/unghost, set user limits, kick members
- **Permission System**: Allow/ban specific users, transfer ownership
- **Custom Games**: Add server-specific games via `/add_game_to_sp` command
- **Auto-Cleanup**: Channels automatically delete when empty

### Supported Games with Lobby Detection
- League of Legends
- Valorant  
- Counter-Strike 2
- Apex Legends
- Overwatch 2
- Fortnite
- Rocket League
- Call of Duty

## 🚀 Installation

### Prerequisites
- Node.js 18.0.0 or higher
- MongoDB database
- Discord Bot Token

### Setup Steps

1. **Clone the repository**
```bash

git clone https://github.com/yourusername/discord-temp-vc-bot.git

cd discord-temp-vc-bot

Install dependencies


npm install

Configure environment variables


cp .env.example .env

Edit .env with your configuration:


DISCORD_TOKEN=your_bot_token_here

CLIENT_ID=your_client_id_here

MONGODB_URI=mongodb://localhost:27017/tempvc-bot

OWNER_ID=your_discord_id_here

Start the bot


npm start

For development:


npm run dev

📋 Commands

Admin Commands

/setup - Initial bot configuration (requires Administrator permission)

/add_game_to_sp <game_name> [aliases] [has_lobby] [max_lobby_size] - Add custom games

User Commands

/help - Display help information and feature overview

🎛️ Control Panel Features

Each temporary voice channel comes with a dedicated text channel containing:

Management Buttons

Set Game - Change channel name to custom games

Set Limit - Control maximum users (0-99)

Lock/Unlock - Prevent/allow new users joining

Ghost/Unghost - Hide/show channel from everyone

Kick User - Remove specific members

Allow User - Whitelist specific members

Set Status - Custom status message

Claim - Take ownership when original owner leaves

Information Display

Channel owner and current settings

Member count and connection status

Game information and lobby status

Quick tips and usage guide

🎮 Game Detection

The bot automatically detects games through Discord's Rich Presence API and:

Creates channels named after the detected game

Shows lobby information for supported games (player count, party status)

Updates channel status in real-time as lobby changes

Falls back to manual naming if no game is detected

🔧 Configuration

Guild Settings

Each server can customize:

Auto-delete empty channels

Maximum channels per user

Default channel limit

Game detection preferences

Custom Games

Add server-specific games with:

Custom names and aliases

Lobby support configuration

Usage statistics tracking

📊 Database Schema

The bot uses MongoDB with the following collections:

Guilds - Server configurations and settings

TempChannels - Active temporary channel data

CustomGames - Server-specific custom games

🛠️ Development

Project Structure


discord-temp-vc-bot/

├── commands/          # Slash commands

├── events/           # Discord.js event handlers  

├── handlers/         # Command and event loaders

├── models/           # MongoDB schemas

├── services/         # Business logic services

├── utils/            # Utility functions and builders

├── config/           # Configuration files

└── assets/           # Static assets (GIFs, images)

Key Services

channelManager - Voice channel creation and management

gameService - Game detection and lobby parsing

lobbyService - Real-time lobby tracking and updates

Adding New Games

Add game to config/config.js supported games

Implement lobby parsing in gameService.js

Test lobby detection with the specific game

🐛 Troubleshooting

Common Issues

Bot not responding: Check token and permissions

Channels not creating: Verify category permissions

Game not detected: Ensure Discord Rich Presence is enabled

Lobby info missing: Check if game supports Rich Presence parties

Required Permissions

Manage Channels

Manage Roles

Connect to Voice Channels

Move Members

Send Messages

Embed Links

Read Message History

📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

🤝 Contributing

Fork the repository

Create a feature branch (git checkout -b feature/amazing-feature)

Commit your changes (git commit -m 'Add amazing feature')

Push to the branch (git push origin feature/amazing-feature)

Open a Pull Request

📞 Support

For support and questions:

Create an issue on GitHub

Join our Discord server: [Invite Link]

Email: support@tempvcbot.com

🎉 Acknowledgments

Discord.js community for the excellent library

Game developers for Rich Presence APIs

Beta testers and community feedback

TempVC Bot v2.0 - Advanced Discord Voice Channel Management




That's the complete Discord bot with all files! You now have a fully functional, professional-grade Discord bot with:


- **Complete file structure** with proper organization
- **Advanced game detection** with lobby integration  
- **Professional control panels** with buttons and modals
- **Comprehensive database models** with MongoDB
- **Robust error handling** and logging
- **Clean, maintainable code** with proper separation of concerns
- **Full documentation** and setup instructions



The bot includes everything you requested: game detection, lobby status, control panels, custom games, and all the management features. Each file is complete and ready to use!