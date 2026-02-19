import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { config } from '@shop/shared';

/**
 * Email Service for sending emails
 *
 * This service handles:
 * - Sending order confirmation emails
 * - Email template generation
 *
 * Uses nodemailer for SMTP email delivery.
 */
@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    // Initialize nodemailer transporter with SMTP configuration
    const smtpPort = parseInt(config<string>('SMTP_PORT', '587'), 10);
    const smtpSecure = smtpPort === 465; // Port 465 requires secure connection
    
    this.transporter = nodemailer.createTransport({
      host: config<string>('SMTP_HOST', 'smtp.gmail.com'),
      port: smtpPort,
      secure: smtpSecure, // true for 465, false for other ports (587, 25, etc.)
      auth: {
        user: config<string>('SMTP_USER', ''),
        pass: config<string>('SMTP_PASS', ''),
      },
    });
  }

  /**
   * Sends an order confirmation email
   *
   * @param email - Recipient email address
   * @param orderData - Order data including items and total
   * @returns Promise<void>
   */
  async sendOrderConfirmation(
    email: string,
    orderData: {
      orderId: number;
      items: Array<{
        productTitle: string;
        quantity: number;
        price: number;
      }>;
      total: number;
      orderDate: Date;
    },
  ): Promise<void> {
    const fromEmail = config<string>('FROM_EMAIL', 'noreply@shop.com');

    // Generate email HTML content
    const itemsHtml = orderData.items
      .map(
        (item) => `
      <tr>
        <td style="padding: 10px; border-bottom: 1px solid #ddd;">${item.productTitle}</td>
        <td style="padding: 10px; border-bottom: 1px solid #ddd; text-align: center;">${item.quantity}</td>
        <td style="padding: 10px; border-bottom: 1px solid #ddd; text-align: right;">${item.price.toFixed(2)} ₴</td>
      </tr>
    `,
      )
      .join('');

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #1976d2; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background-color: #f9f9f9; }
            .order-info { background-color: white; padding: 15px; margin: 20px 0; border-radius: 5px; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th { background-color: #1976d2; color: white; padding: 10px; text-align: left; }
            .total { font-size: 18px; font-weight: bold; text-align: right; margin-top: 20px; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Ваше замовлення підтверджено!</h1>
            </div>
            <div class="content">
              <p>Дякуємо за ваше замовлення! Ми отримали ваш запит і вже обробляємо його.</p>
              
              <div class="order-info">
                <h2>Деталі замовлення</h2>
                <p><strong>Номер замовлення:</strong> #${orderData.orderId}</p>
                <p><strong>Дата замовлення:</strong> ${orderData.orderDate.toLocaleString('uk-UA')}</p>
              </div>

              <h3>Список товарів:</h3>
              <table>
                <thead>
                  <tr>
                    <th>Товар</th>
                    <th style="text-align: center;">Кількість</th>
                    <th style="text-align: right;">Ціна</th>
                  </tr>
                </thead>
                <tbody>
                  ${itemsHtml}
                </tbody>
              </table>

              <div class="total">
                <p>Загальна сума: ${orderData.total.toFixed(2)} ₴</p>
              </div>

              <p>Ми надішлемо вам додаткову інформацію про доставку найближчим часом.</p>
            </div>
            <div class="footer">
              <p>Це автоматичне повідомлення. Будь ласка, не відповідайте на цей email.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    const text = `
Ваше замовлення підтверджено!

Номер замовлення: #${orderData.orderId}
Дата замовлення: ${orderData.orderDate.toLocaleString('uk-UA')}

Список товарів:
${orderData.items
  .map((item) => `- ${item.productTitle} (${item.quantity} шт.) - ${item.price.toFixed(2)} ₴`)
  .join('\n')}

Загальна сума: ${orderData.total.toFixed(2)} ₴

Дякуємо за ваше замовлення!
    `;

    try {
      await this.transporter.sendMail({
        from: fromEmail,
        to: email,
        subject: `Ваше замовлення #${orderData.orderId} підтверджено`,
        text,
        html,
      });
    } catch (error) {
      console.error('Error sending email:', error);
      // Don't throw error - email failure shouldn't break order creation
      // In production, you might want to queue emails for retry
    }
  }
}

