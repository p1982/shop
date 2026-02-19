import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { config } from '@shop/shared';

/**
 * Email Service for sending authentication emails
 *
 * This service handles:
 * - Sending password reset emails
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
   * Sends an email verification email
   *
   * @param email - Recipient email address
   * @param verificationToken - Email verification JWT token
   * @param userName - User name (optional)
   * @returns Promise<void>
   */
  async sendVerificationEmail(
    email: string,
    verificationToken: string,
    userName?: string | null,
  ): Promise<void> {
    const fromEmail = config<string>('FROM_EMAIL', 'noreply@shop.com');
    const frontendUrl = config<string>('FRONTEND_URL', 'http://localhost:3000');
    const verificationUrl = `${frontendUrl}/${config<string>('DEFAULT_LOCALE', 'uk')}/email-confirmation?token=${verificationToken}`;

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #4caf50; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background-color: #f9f9f9; }
            .button { display: inline-block; padding: 12px 24px; background-color: #4caf50; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
            .info { background-color: #e3f2fd; padding: 15px; border-left: 4px solid #2196f3; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Підтвердження email адреси</h1>
            </div>
            <div class="content">
              <p>Вітаємо${userName ? `, ${userName}` : ''}!</p>
              
              <p>Дякуємо за реєстрацію в нашому магазині!</p>
              
              <p>Для завершення реєстрації та активації вашого облікового запису, будь ласка, підтвердіть вашу email адресу, натиснувши на кнопку нижче:</p>
              
              <div style="text-align: center;">
                <a href="${verificationUrl}" class="button">Підтвердити email</a>
              </div>
              
              <p>Або скопіюйте та вставте це посилання у ваш браузер:</p>
              <p style="word-break: break-all; color: #4caf50;">${verificationUrl}</p>
              
              <div class="info">
                <strong>Важливо:</strong> Це посилання дійсне протягом 24 годин. Якщо ви не реєструвалися, проігноруйте цей лист.
              </div>
            </div>
            <div class="footer">
              <p>Це автоматичне повідомлення. Будь ласка, не відповідайте на цей email.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    const text = `
Підтвердження email адреси

Вітаємо${userName ? `, ${userName}` : ''}!

Дякуємо за реєстрацію в нашому магазині!

Для завершення реєстрації та активації вашого облікового запису, будь ласка, підтвердіть вашу email адресу, перейшовши за посиланням:
${verificationUrl}

Важливо: Це посилання дійсне протягом 24 годин. Якщо ви не реєструвалися, проігноруйте цей лист.
    `;

    try {
      await this.transporter.sendMail({
        from: fromEmail,
        to: email,
        subject: 'Підтвердження email адреси',
        text,
        html,
      });
    } catch (error) {
      console.error('Error sending verification email:', error);
      // Don't throw error - email failure shouldn't break registration
      // In production, you might want to queue emails for retry
    }
  }

  /**
   * Sends a password reset email
   *
   * @param email - Recipient email address
   * @param resetToken - Password reset token
   * @param userName - User name (optional)
   * @returns Promise<void>
   */
  async sendPasswordResetEmail(
    email: string,
    resetToken: string,
    userName?: string | null,
  ): Promise<void> {
    const fromEmail = config<string>('FROM_EMAIL', 'noreply@shop.com');
    const frontendUrl = config<string>('FRONTEND_URL', 'http://localhost:3000');
    const resetUrl = `${frontendUrl}/${config<string>('DEFAULT_LOCALE', 'uk')}/reset-password?token=${resetToken}`;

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
            .button { display: inline-block; padding: 12px 24px; background-color: #1976d2; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
            .warning { background-color: #fff3cd; padding: 15px; border-left: 4px solid #ffc107; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Відновлення пароля</h1>
            </div>
            <div class="content">
              <p>Вітаємо${userName ? `, ${userName}` : ''}!</p>
              
              <p>Ми отримали запит на відновлення пароля для вашого облікового запису.</p>
              
              <p>Для встановлення нового пароля, будь ласка, натисніть на кнопку нижче:</p>
              
              <div style="text-align: center;">
                <a href="${resetUrl}" class="button">Відновити пароль</a>
              </div>
              
              <p>Або скопіюйте та вставте це посилання у ваш браузер:</p>
              <p style="word-break: break-all; color: #1976d2;">${resetUrl}</p>
              
              <div class="warning">
                <strong>Важливо:</strong> Це посилання дійсне протягом 1 години. Якщо ви не запитували відновлення пароля, проігноруйте цей лист.
              </div>
            </div>
            <div class="footer">
              <p>Це автоматичне повідомлення. Будь ласка, не відповідайте на цей email.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    const text = `
Відновлення пароля

Вітаємо${userName ? `, ${userName}` : ''}!

Ми отримали запит на відновлення пароля для вашого облікового запису.

Для встановлення нового пароля, будь ласка, перейдіть за посиланням:
${resetUrl}

Важливо: Це посилання дійсне протягом 1 години. Якщо ви не запитували відновлення пароля, проігноруйте цей лист.
    `;

    try {
      await this.transporter.sendMail({
        from: fromEmail,
        to: email,
        subject: 'Відновлення пароля',
        text,
        html,
      });
    } catch (error) {
      console.error('Error sending password reset email:', error);
      // Don't throw error - email failure shouldn't break password reset request
      // In production, you might want to queue emails for retry
    }
  }
}

