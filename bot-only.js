// ===== BOT-ONLY VERSION FOR RENDER.COM =====
// This file runs only the Telegram bot without Electron UI

require('dotenv').config();
const path = require('path');

// Set environment variables for bot-only mode
process.env.BOT_ONLY = 'true';
process.env.NODE_ENV = 'production';

// Import required modules
const { Database } = require('./src/main/modules/database');
const { Encryption } = require('./src/main/modules/encryption');
const { TelegramBot } = require('./src/main/modules/telegram-bot');
const healthCheck = require('./health-check');

// Initialize and start bot
async function startBotOnly() {
    try {
        console.log('🤖 Starting Farm GPT Bot (Render.com version)...');
        console.log('📱 Chế độ chạy 24/7 trên Render.com');
        console.log('=====================================');
        
        // Check required environment variables
        if (!process.env.BOT_TOKEN) {
            throw new Error('BOT_TOKEN is required in environment variables');
        }
        
        // Initialize database and encryption
        const encryption = new Encryption(process.env.MASTER_KEY || 'farmgpt2024securekey32chars');
        const database = new Database({ app: { getPath: () => process.cwd() } });
        await database.init();
        
        console.log('✅ Database initialized');
        
        // Initialize Telegram Bot
        const telegramBot = new TelegramBot(process.env.BOT_TOKEN || process.env.TELEGRAM_BOT_TOKEN, database, encryption);
        console.log('✅ Telegram Bot initialized');
        
        // Store bot instance globally for health check
        global.telegramBot = telegramBot;
        
        console.log('🎉 Bot đã sẵn sàng hoạt động 24/7 trên Render.com!');
        console.log('📱 Bot sẽ tự động báo farms sắp hết hạn');
        console.log('💡 Gửi /menu trong Telegram để xem các lệnh');
        console.log('📊 Gửi /checkexp để kiểm tra farms sắp hết hạn');
        console.log('🔧 Gửi /testalert để test hệ thống báo hết hạn');
        console.log('🏥 Health check available at: /health');
        
        // Keep the process alive
        process.on('SIGINT', () => {
            console.log('🛑 Bot đang tắt...');
            process.exit(0);
        });
        
        process.on('SIGTERM', () => {
            console.log('🛑 Bot đang tắt (SIGTERM)...');
            process.exit(0);
        });
        
        // Log bot status every hour
        setInterval(() => {
            const now = new Date();
            console.log(`📊 Bot status: ${now.toLocaleString()} - Đang hoạt động bình thường`);
        }, 60 * 60 * 1000); // Every hour
        
    } catch (error) {
        console.error('❌ Lỗi khởi động bot:', error);
        process.exit(1);
    }
}

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
    console.error('❌ Uncaught Exception:', error);
    // Don't exit, let Render handle restart
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
    // Don't exit, let Render handle restart
});

// Start the bot
startBotOnly();





















