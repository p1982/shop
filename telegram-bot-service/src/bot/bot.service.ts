import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Telegraf, Context } from 'telegraf';
import { FaqService } from '../faq/faq.service';

/**
 * Telegram Bot Service
 * 
 * Handles Telegram bot interactions using Telegraf library.
 * Responds to user messages with FAQ answers.
 */
@Injectable()
export class BotService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(BotService.name);
  private bot: Telegraf;

  constructor(
    private readonly configService: ConfigService,
    private readonly faqService: FaqService,
  ) {}

  async onModuleInit() {
    const token = this.configService.get<string>('TELEGRAM_BOT_TOKEN');
    
    if (!token) {
      this.logger.error('TELEGRAM_BOT_TOKEN is not set. Bot will not start.');
      return;
    }

    this.bot = new Telegraf(token);

    // Register command handlers
    this.bot.command('start', (ctx) => this.handleStart(ctx));
    this.bot.command('help', (ctx) => this.handleHelp(ctx));

    // Register message handler
    this.bot.on('text', (ctx) => this.handleMessage(ctx));

    // Error handling
    this.bot.catch((err, ctx) => {
      this.logger.error(`Error for update ${ctx.update.update_id}:`, err);
    });

    // Start bot with polling (for development)
    // In production, you might want to use webhooks instead
    try {
      await this.bot.launch();
      this.logger.log('🤖 Telegram bot started successfully');
    } catch (error) {
      this.logger.error('Failed to start Telegram bot:', error);
    }
  }

  async onModuleDestroy() {
    if (this.bot) {
      this.bot.stop();
      this.logger.log('Telegram bot stopped');
    }
  }

  /**
   * Handle /start command
   */
  private async handleStart(ctx: Context) {
    const welcomeMessage = 
      `👋 Вітаємо в нашому магазині!\n\n` +
      `Я допоможу вам з питаннями про:\n` +
      `• Доставку\n` +
      `• Оплату\n` +
      `• Повернення товарів\n` +
      `• Гарантію\n` +
      `• Контакти\n` +
      `• Режим роботи\n` +
      `• Знижки та акції\n\n` +
      `Просто напишіть ваше питання, і я надам відповідь!\n` +
      `Або використайте /help для списку доступних тем.`;

    await ctx.reply(welcomeMessage);
  }

  /**
   * Handle /help command
   */
  private async handleHelp(ctx: Context) {
    const helpMessage = this.faqService.getHelpMessage();
    await ctx.reply(helpMessage);
  }

  /**
   * Handle text messages
   */
  private async handleMessage(ctx: Context) {
    const message = ctx.message && 'text' in ctx.message ? ctx.message.text : null;
    
    if (!message) {
      return;
    }

    // Get answer from FAQ service
    const answer = this.faqService.getAnswer(message);

    if (answer) {
      await ctx.reply(answer);
    } else {
      // Send default answer
      const defaultAnswer = this.faqService.getDefaultAnswer();
      await ctx.reply(defaultAnswer);
    }
  }

  /**
   * Get bot instance (for webhook setup if needed)
   */
  getBot(): Telegraf {
    return this.bot;
  }
}

