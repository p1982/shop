# Налаштування Google OAuth авторизації

## Необхідні ENV змінні

Всі змінні для Google OAuth тепер додані в `env.example`. Переконайтеся, що вони є в вашому `.env` файлі:

### Обов'язкові змінні:

```env
# Google OAuth
GOOGLE_APP_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_APP_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:4200/api/auth/google/redirect

# JWT (для генерації токенів після OAuth)
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=1h
JWT_EXPIRS_IN_LONG=7d

# Frontend URL (для редиректу після успішної авторизації)
FRONTEND_URL=http://localhost:3000

# URL мікросервісу авторизації (для API Gateway)
USER_AUTH_SERVICE_URL=http://localhost:4201
```

### Опціональні змінні:

- `GOOGLE_CALLBACK_URL` - якщо не вказано, використовується дефолт: `http://localhost:4200/api/auth/google/redirect`
- `JWT_EXPIRES_IN` - термін дії access token (за замовчуванням: `1h`)
- `JWT_EXPIRS_IN_LONG` - термін дії refresh token (за замовчуванням: `7d`)

## Як отримати Google OAuth credentials

1. **Перейдіть до Google Cloud Console:**
   - https://console.cloud.google.com/

2. **Створіть новий проект або виберіть існуючий**

3. **Увімкніть Google+ API:**
   - Перейдіть до "APIs & Services" > "Library"
   - Знайдіть "Google+ API" або "Google Identity"
   - Натисніть "Enable"

4. **Налаштуйте OAuth consent screen:**
   - Перейдіть до "APIs & Services" > "OAuth consent screen"
   - Заповніть обов'язкові поля:
     - App name: назва вашого додатку
     - User support email: ваша електронна пошта
     - Developer contact information: ваша електронна пошта
   - **Додайте Privacy Policy URL:**
     - Development: `http://localhost:3000/uk/policy` або `http://localhost:3000/en/policy`
     - Production: `https://yourdomain.com/uk/policy` або `https://yourdomain.com/en/policy`
   - Додайте Terms of Service URL (опціонально)
   - Збережіть зміни

5. **Створіть OAuth 2.0 Client ID:**
   - Перейдіть до "APIs & Services" > "Credentials"
   - Натисніть "Create Credentials" > "OAuth client ID"
   - Виберіть тип: "Web application"
   - Додайте Authorized redirect URIs:
     - Development: `http://localhost:4200/api/auth/google/redirect`
     - Production: `https://yourdomain.com/api/auth/google/redirect`

5. **Скопіюйте credentials:**
   - Client ID → `GOOGLE_APP_ID`
   - Client secret → `GOOGLE_APP_SECRET`

## Перевірка налаштування

Після додавання змінних до `.env`:

1. Перезапустіть мікросервіси:
   ```bash
   npm run dev:microservices
   ```

2. Перевірте, що endpoint доступний:
   ```bash
   curl http://localhost:4200/api/auth/google
   ```
   Має відбутися редирект на Google OAuth consent screen.

3. Після авторизації користувач буде перенаправлений на:
   ```
   http://localhost:3000?oauth=success&provider=google
   ```

## Структура OAuth flow

1. Користувач натискає "Sign in with Google" на фронтенді
2. Фронтенд робить GET запит до `/api/auth/google`
3. API Gateway проксує запит до `user-auth-service`
4. `user-auth-service` перенаправляє на Google OAuth consent screen
5. Після авторизації Google перенаправляє на `/api/auth/google/redirect`
6. `user-auth-service` обробляє callback, створює/оновлює користувача
7. Генеруються JWT токени (access + refresh)
8. Токени встановлюються як HTTP-only cookies
9. Користувач перенаправляється на фронтенд з параметром `oauth=success`

## Troubleshooting

### Помилка "redirect_uri_mismatch"
- Перевірте, що `GOOGLE_CALLBACK_URL` точно відповідає URI в Google Cloud Console
- Переконайтеся, що немає зайвих слешів або пробілів

### Помилка "invalid_client"
- Перевірте, що `GOOGLE_APP_ID` та `GOOGLE_APP_SECRET` правильні
- Переконайтеся, що OAuth consent screen налаштований

### Помилка "JWT_SECRET is required"
- Додайте `JWT_SECRET` до `.env` файлу
- Перезапустіть мікросервіси

## Production налаштування

Для продакшену:

1. Оновіть `GOOGLE_CALLBACK_URL` на production URL
2. Додайте production URL до Authorized redirect URIs в Google Cloud Console
3. Використовуйте сильний `JWT_SECRET` (мінімум 32 символи)
4. Встановіть `NODE_ENV=production`
5. Переконайтеся, що `FRONTEND_URL` вказує на production домен
