
module.exports = {
    name: 'ready',
    once: true,
    async execute(client) {
        console.log(`✅ Bot successfully initialized!`);
        console.log(`🤖 Logged in as ${client.user.tag}`);
        console.log(`📊 Serving ${client.guilds.cache.size} servers`);
        console.log(`👥 Watching ${client.users.cache.size} users`);
        
        // Set bot activity
        client.user.setActivity('🎮 Voice Channels', { type: 'WATCHING' });
        
        // Initialize global client for modal handling
        global.client = client;
        global.client.pendingModalUsers = new Map();
        
        // Clean up expired pending users every 5 minutes
        setInterval(() => {
            const now = Date.now();
            const expiredUsers = [];
            
            for (const [userId, userData] of global.client.pendingModalUsers.entries()) {
                if (now - userData.timestamp > 300000) { // 5 minutes
                    expiredUsers.push(userId);
                }
            }
            
            expiredUsers.forEach(userId => {
                global.client.pendingModalUsers.delete(userId);
            });
            
            if (expiredUsers.length > 0) {
                console.log(`🧹 Cleaned up ${expiredUsers.length} expired pending modal users`);
            }
        }, 300000); // 5 minutes
    }
};