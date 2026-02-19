import { Module } from '@nestjs/common';
import { FaqService } from './faq.service';

/**
 * FAQ Module
 * 
 * Provides FAQ functionality for the bot
 */
@Module({
  providers: [FaqService],
  exports: [FaqService],
})
export class FaqModule {}

