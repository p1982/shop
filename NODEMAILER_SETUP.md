# Налаштування Nodemailer

Nodemailer використовується для відправки email-листів (наприклад, для відновлення пароля).

## Необхідні змінні оточення

Додайте до вашого `.env` файлу (в корені проекту):

```env
# Email (Shared) - Nodemailer Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
FROM_EMAIL=noreply@shop.com
FRONTEND_URL=http://localhost:3000
DEFAULT_LOCALE=uk
```

## Налаштування для різних провайдерів

### Gmail (рекомендовано для розробки)

1. **Увімкніть 2-факторну аутентифікацію** в вашому Google акаунті
2. **Створіть App Password:**
   - Перейдіть на https://myaccount.google.com/apppasswords
   - Виберіть "Mail" та "Other (Custom name)"
   - Введіть назву (наприклад, "Shop App")
   - Скопіюйте згенерований 16-символьний пароль
3. **Додайте до .env:**
   ```env
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=xxxx xxxx xxxx xxxx  # 16-символьний App Password
   FROM_EMAIL=your-email@gmail.com
   ```

### Outlook/Hotmail

```env
SMTP_HOST=smtp-mail.outlook.com
SMTP_PORT=587
SMTP_USER=your-email@outlook.com
SMTP_PASS=your-password
FROM_EMAIL=your-email@outlook.com
```

### SendGrid

1. Зареєструйтеся на https://sendgrid.com
2. Створіть API ключ
3. Додайте до .env:
   ```env
   SMTP_HOST=smtp.sendgrid.net
   SMTP_PORT=587
   SMTP_USER=apikey
   SMTP_PASS=your-sendgrid-api-key
   FROM_EMAIL=noreply@yourdomain.com
   ```

### Mailgun

1. Зареєструйтеся на https://mailgun.com
2. Отримайте SMTP credentials
3. Додайте до .env:
   ```env
   SMTP_HOST=smtp.mailgun.org
   SMTP_PORT=587
   SMTP_USER=your-mailgun-username
   SMTP_PASS=your-mailgun-password
   FROM_EMAIL=noreply@yourdomain.com
   ```

## Додаткові змінні

- `FRONTEND_URL` - URL фронтенду для посилань у листах (наприклад, для відновлення пароля)
- `DEFAULT_LOCALE` - Мова за замовчуванням для посилань (uk, en, тощо)

## Тестування

Після налаштування перезапустіть мікросервіси:

```bash
npm run dev:microservices
```

Email-листи будуть відправлятися автоматично при:
- Запиті на відновлення пароля
- Реєстрації нового користувача (якщо додано цю функціональність)

## Troubleshooting

### Помилка "Invalid login"
- Перевірте правильність `SMTP_USER` та `SMTP_PASS`
- Для Gmail використовуйте App Password, а не звичайний пароль
- Переконайтеся, що 2FA увімкнено

### Помилка "Connection timeout"
- Перевірте `SMTP_HOST` та `SMTP_PORT`
- Переконайтеся, що порт не заблокований файрволом
- Спробуйте використати порт 465 з `secure: true` (потрібно змінити в коді)

### Листи не надходять
- Перевірте папку "Спам"
- Переконайтеся, що `FROM_EMAIL` валідний
- Перевірте логи сервісу на наявність помилок
