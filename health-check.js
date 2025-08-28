// ===== HEALTH CHECK ENDPOINT FOR RENDER.COM =====
// This file provides health check endpoints for monitoring

const express = require('express');
const app = express();
const port = process.env.PORT || 3000;

// Health check endpoint
app.get('/health', (req, res) => {
    const health = {
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        bot: {
            status: 'running',
            version: '1.0.0'
        }
    };
    
    res.status(200).json(health);
});

// Root endpoint for UptimeRobot
app.get('/', (req, res) => {
    res.status(200).json({
        message: 'Farm GPT Bot is running',
        status: 'online',
        timestamp: new Date().toISOString()
    });
});

// Bot status endpoint
app.get('/bot-status', (req, res) => {
    // Check if bot is running
    const botRunning = global.telegramBot && global.telegramBot.bot;
    
    res.status(200).json({
        bot: {
            running: !!botRunning,
            status: botRunning ? 'online' : 'offline'
        },
        timestamp: new Date().toISOString()
    });
});

// Start server
app.listen(port, () => {
    console.log(`🏥 Health check server running on port ${port}`);
    console.log(`📊 Health check available at: http://localhost:${port}/health`);
});

module.exports = app;
