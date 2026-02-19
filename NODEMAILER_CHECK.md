# Перевірка конфігурації Nodemailer ✅

## Статус перевірки

### ✅ Всі ENV змінні налаштовані правильно

#### Обов'язкові змінні для nodemailer:
- ✅ `SMTP_HOST` - хост SMTP сервера (за замовчуванням: `smtp.gmail.com`)
- ✅ `SMTP_PORT` - порт SMTP сервера (за замовчуванням: `587`)
- ✅ `SMTP_USER` - користувач для автентифікації
- ✅ `SMTP_PASS` - пароль для автентифікації
- ✅ `FROM_EMAIL` - email адреса відправника (за замовчуванням: `noreply@shop.com`)

#### Додаткові змінні для email функціональності:
- ✅ `FRONTEND_URL` - URL фронтенду для посилань у листах (за замовчуванням: `http://localhost:3000`)
- ✅ `DEFAULT_LOCALE` - мова за замовчуванням для посилань (за замовчуванням: `uk`)

### ✅ Покращення конфігурації

1. **Автоматичне визначення secure з'єднання:**
   - Порт 465 → `secure: true` (SSL/TLS)
   - Порт 587 → `secure: false` (STARTTLS)
   - Інші порти → `secure: false`

2. **Оновлено обидва EmailService:**
   - `user-auth-service/src/email/email.service.ts` ✅
   - `catalog-service/src/email/email.service.ts` ✅

3. **Оновлено env.example:**
   - Додано приклади для різних провайдерів
   - Додано приклад для Gmail з портом 465
   - Додано коментарі з інструкціями

## Використання в коді

### user-auth-service
Використовує для:
- Відправки листів відновлення пароля

### catalog-service
Використовує для:
- Відправки листів підтвердження замовлення

## Приклад конфігурації для .env

```env
# Gmail (порт 587 - STARTTLS, рекомендовано)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-16-char-app-password
FROM_EMAIL=your-email@gmail.com
FRONTEND_URL=http://localhost:3000
DEFAULT_LOCALE=uk

# Або Gmail (порт 465 - SSL/TLS)
# SMTP_PORT=465
# (secure буде автоматично встановлено в true)
```

## Висновок

✅ **Конфігурація nodemailer повністю налаштована та готова до використання**

Всі необхідні ENV змінні присутні в `env.example`, код автоматично визначає тип з'єднання залежно від порту, і є значення за замовчуванням для всіх параметрів.
