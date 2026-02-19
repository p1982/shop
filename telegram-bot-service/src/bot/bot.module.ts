import { Module } from '@nestjs/common';
import { BotService } from './bot.service';
import { FaqModule } from '../faq/faq.module';

/**
 * Bot Module
 * 
 * Provides Telegram bot functionality
 */
@Module({
  imports: [FaqModule],
  providers: [BotService],
  exports: [BotService],
})
export class BotModule {}

