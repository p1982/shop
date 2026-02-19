import { Injectable } from '@nestjs/common';

/**
 * FAQ Service
 * 
 * Provides answers to common questions for the Telegram bot.
 * This service contains predefined answers for frequently asked questions.
 */
@Injectable()
export class FaqService {
  private readonly faqData: Map<string, string> = new Map([
    [
      'доставка',
      '🚚 Доставка здійснюється по всій Україні. Терміни доставки: 1-3 робочі дні. Вартість доставки залежить від ваги та розміру товару. Безкоштовна доставка при замовленні від 1000 грн.',
    ],
    [
      'оплата',
      '💳 Ми приймаємо оплату: готівкою при отриманні, банківською карткою онлайн, через Приват24, Monobank. Всі платежі безпечні та захищені.',
    ],
    [
      'повернення',
      '↩️ Ви можете повернути товар протягом 14 днів з моменту покупки. Товар повинен бути в оригінальній упаковці, без слідів використання. Зв\'яжіться з нами для оформлення повернення.',
    ],
    [
      'гарантія',
      '🛡️ На всі товари надається гарантія від виробника. Термін гарантії вказано в описі кожного товару. При наявності дефектів зверніться до нашої служби підтримки.',
    ],
    [
      'контакти',
      '📞 Наші контакти:\n📱 Телефон: +380504432255\n📧 Email: info@shop.com\n💬 WhatsApp: +380504432255\n📍 Адреса: м. Київ, вул. Прикладна, 1',
    ],
    [
      'режим роботи',
      '🕐 Режим роботи:\nПонеділок - П\'ятниця: 9:00 - 18:00\nСубота: 10:00 - 16:00\nНеділя: вихідний\nОнлайн замовлення приймаються 24/7',
    ],
    [
      'знижки',
      '🎁 Регулярні акції та знижки:\n- Знижка 10% для нових клієнтів\n- Безкоштовна доставка від 1000 грн\n- Програма лояльності з накопичувальними бонусами\nПідписуйтесь на наші соціальні мережі, щоб не пропустити акції!',
    ],
    [
      'каталог',
      '📦 Наш каталог містить широкий асортимент товарів різних категорій. Переглянути каталог можна на нашому сайті або запитати конкретний товар у цьому чаті.',
    ],
  ]);

  /**
   * Get answer for a question
   * @param question - User's question (normalized to lowercase)
   * @returns Answer string or null if no match found
   */
  getAnswer(question: string): string | null {
    const normalizedQuestion = question.toLowerCase().trim();
    
    // Direct match
    const directAnswer = this.faqData.get(normalizedQuestion);
    if (directAnswer) {
      return directAnswer;
    }

    // Partial match - check if question contains any FAQ keyword
    for (const [keyword, answer] of this.faqData.entries()) {
      if (normalizedQuestion.includes(keyword)) {
        return answer;
      }
    }

    return null;
  }

  /**
   * Get all available FAQ topics
   * @returns Array of FAQ keywords
   */
  getAvailableTopics(): string[] {
    return Array.from(this.faqData.keys());
  }

  /**
   * Get default help message
   * @returns Help message with available topics
   */
  getHelpMessage(): string {
    const topics = this.getAvailableTopics();
    return `👋 Привіт! Я допоможу вам з питаннями про наш магазин.\n\n` +
           `📋 Доступні теми:\n` +
           topics.map(topic => `• ${topic}`).join('\n') +
           `\n\n💡 Просто напишіть питання, і я надам відповідь!\n` +
           `Або використайте команду /help для цієї підказки.`;
  }

  /**
   * Get default answer when no match is found
   * @returns Default answer message
   */
  getDefaultAnswer(): string {
    return `🤔 На жаль, я не знаю відповіді на це питання.\n\n` +
           `📞 Зверніться до нашої служби підтримки:\n` +
           `📱 Телефон: +380504432255\n` +
           `💬 WhatsApp: +380504432255\n` +
           `📧 Email: info@shop.com\n\n` +
           `Або спробуйте задати питання іншими словами. Використайте /help для списку доступних тем.`;
  }
}

