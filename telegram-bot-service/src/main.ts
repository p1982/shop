import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import { Logger } from '@nestjs/common';
import { BotService } from './bot/bot.service';

/**
 * Bootstrap function for Telegram Bot Service
 * 
 * Initializes and starts the Telegram Bot service.
 * This service runs as a standalone application and connects to Telegram API.
 */
async function bootstrap() {
  const logger = new Logger('Bootstrap');
  
  // Create NestJS application
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn', 'log', 'debug', 'verbose'],
  });

  // Get BotService to initialize the bot
  app.get(BotService);

  logger.log('🚀 Telegram Bot Service is running');
  logger.log('🤖 Bot is listening for messages...');
}

// Start the service
bootstrap().catch((error) => {
  console.error('Failed to start Telegram Bot Service:', error);
  process.exit(1);
});

