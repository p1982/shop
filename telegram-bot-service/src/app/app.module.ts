import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BotModule } from '../bot/bot.module';

/**
 * Telegram Bot Service Application Module
 * 
 * This is the root module for the Telegram Bot microservice.
 * It initializes the Telegram bot and handles user interactions.
 */
@Module({
  imports: [
    // Configure environment variables
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '.env.local'],
    }),
    // Bot module for Telegram bot functionality
    BotModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}

