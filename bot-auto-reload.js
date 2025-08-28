// ===== BOT AUTO-RELOAD DATA =====
// Bot hosting tự động reload dữ liệu từ file

require('dotenv').config();
const path = require('path');
const fs = require('fs');

// Set environment variables for hosted mode
process.env.BOT_ONLY = 'true';
process.env.NODE_ENV = 'production';

// Import required modules
const { Database } = require('./src/main/modules/database');
const { Encryption } = require('./src/main/modules/encryption');
const { TelegramBot } = require('./src/main/modules/telegram-bot');
const healthCheck = require('./health-check');

let telegramBot;
let database;
let encryption;
let lastDataUpdate = 0;

// Initialize and start bot
async function startAutoReloadBot() {
    try {
        console.log('🤖 Starting Farm GPT Bot (Auto-Reload)...');
        console.log('📱 Bot sẽ tự động reload dữ liệu từ file');
        console.log('🔄 Khi file desktop-sync-data.json thay đổi, bot sẽ tự động cập nhật');
        console.log('=====================================');
        
        // Check required environment variables
        if (!process.env.BOT_TOKEN) {
            throw new Error('BOT_TOKEN is required in environment variables');
        }
        
        // Initialize database and encryption
        encryption = new Encryption(process.env.MASTER_KEY || 'farmgpt2024securekey32chars');
        database = new Database({ app: { getPath: () => process.cwd() } });
        await database.init();
        
        console.log('✅ Database initialized');
        
        // Load initial data
        await loadDesktopData();
        
        // Initialize Telegram Bot
        telegramBot = new TelegramBot(process.env.BOT_TOKEN || process.env.TELEGRAM_BOT_TOKEN, database, encryption);
        console.log('✅ Telegram Bot initialized');
        
        // Store bot instance globally for health check
        global.telegramBot = telegramBot;
        
        console.log('🎉 Bot đã sẵn sàng hoạt động 24/7 với auto-reload!');
        console.log('📱 Bot sẽ tự động cập nhật dữ liệu');
        console.log('💡 Gửi /menu trong Telegram để xem các lệnh');
        console.log('📊 Gửi /checkexp để kiểm tra farms sắp hết hạn');
        console.log('🔧 Gửi /testalert để test hệ thống báo hết hạn');
        console.log('🏥 Health check available at: /health');
        
        // Setup auto-reload
        setupAutoReload();
        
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

// Setup auto-reload system
function setupAutoReload() {
    console.log('🔄 Setting up auto-reload system...');
    
    const dataFile = './desktop-sync-data.json';
    
    // Check for data file every 30 seconds
    setInterval(async () => {
        try {
            if (fs.existsSync(dataFile)) {
                const stats = fs.statSync(dataFile);
                const fileTime = stats.mtime.getTime();
                
                if (fileTime > lastDataUpdate) {
                    console.log('🔄 Data file updated, reloading...');
                    await loadDesktopData();
                    lastDataUpdate = fileTime;
                    
                    // Restart bot with new data
                    if (telegramBot) {
                        console.log('🔄 Restarting bot with new data...');
                        telegramBot = new TelegramBot(process.env.BOT_TOKEN || process.env.TELEGRAM_BOT_TOKEN, database, encryption);
                        global.telegramBot = telegramBot;
                        console.log('✅ Bot restarted with new data');
                    }
                }
            }
        } catch (error) {
            console.error('❌ Error checking data file:', error);
        }
    }, 30000); // Check every 30 seconds
}

// Load data from desktop sync file
async function loadDesktopData() {
    try {
        const dataFile = './desktop-sync-data.json';
        
        if (fs.existsSync(dataFile)) {
            const data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
            console.log('📊 Loading desktop data...');
            
            // Update database with desktop data
            if (data.data && data.data.farms) {
                console.log(`🏭 Loading ${data.data.farms.length} farms`);
                // Clear existing farms and add new ones
                await database.farms.remove({}, { multi: true });
                for (const farm of data.data.farms) {
                    await database.farms.insert(farm);
                }
            }
            
            if (data.data && data.data.users) {
                console.log(`👥 Loading ${data.data.users.length} users`);
                await database.users.remove({}, { multi: true });
                for (const user of data.data.users) {
                    await database.users.insert(user);
                }
            }
            
            if (data.data && data.data.roles) {
                console.log(`🎭 Loading ${data.data.roles.length} roles`);
                await database.roles.remove({}, { multi: true });
                for (const role of data.data.roles) {
                    await database.roles.insert(role);
                }
            }
            
            if (data.data && data.data.farmPermissions) {
                console.log(`🔐 Loading ${data.data.farmPermissions.length} permissions`);
                await database.farmPermissions.remove({}, { multi: true });
                for (const perm of data.data.farmPermissions) {
                    await database.farmPermissions.insert(perm);
                }
            }
            
            console.log('✅ Desktop data loaded successfully');
            lastDataUpdate = Date.now();
        } else {
            console.log('⚠️ No desktop data file found');
        }
    } catch (error) {
        console.error('❌ Error loading desktop data:', error);
    }
}

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
    console.error('❌ Uncaught Exception:', error);
    // Don't exit, let hosting handle restart
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
    // Don't exit, let hosting handle restart
});

// Start the bot
startAutoReloadBot();
