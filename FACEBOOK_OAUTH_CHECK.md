# Перевірка Facebook OAuth Flow ✅

## Статус: Всі компоненти налаштовані правильно

### ✅ 1. ENV змінні

Всі необхідні змінні є в `env.example`:

```env
# OAuth - Facebook
FACEBOOK_APP_ID=your-facebook-app-id
FACEBOOK_APP_SECRET=your-facebook-app-secret
FACEBOOK_CALLBACK_URL=http://localhost:4200/api/auth/facebook/redirect
```

**Перевірка:**
- ✅ `FACEBOOK_APP_ID` - використовується в `FacebookStrategy`
- ✅ `FACEBOOK_APP_SECRET` - використовується в `FacebookStrategy`
- ✅ `FACEBOOK_CALLBACK_URL` - має дефолт значення, якщо не вказано
- ✅ `FRONTEND_URL` - використовується для редиректу після OAuth
- ✅ `JWT_SECRET` - потрібен для генерації токенів
- ✅ `USER_AUTH_SERVICE_URL` - потрібен для API Gateway

### ✅ 2. Facebook Strategy

**Файл:** `user-auth-service/src/auth/facebook.service.ts`

**Налаштування:**
- ✅ Використовує `passport-facebook`
- ✅ Правильно налаштовані `clientID` та `clientSecret`
- ✅ `callbackURL` з дефолтним значенням
- ✅ `profileFields: ['id', 'name', 'email']` - запитує необхідні поля
- ✅ `passReqToCallback: true` - передає request для доступу до response

**Метод validate:**
- ✅ Викликає `authService.findOrCreateUserByProvider`
- ✅ Передає правильний `providerName: 'facebook'`
- ✅ Повертає `PassportValidateResult` з user та token

### ✅ 3. OAuth Controller

**Файл:** `user-auth-service/src/auth/oauth.controller.ts`

**Endpoints:**
- ✅ `GET /auth/facebook` - ініціює Facebook OAuth flow
- ✅ `GET /auth/facebook/redirect` - обробляє callback від Facebook

**Логіка:**
- ✅ Використовує `AuthGuard('facebook')` для обох endpoints
- ✅ Правильно обробляє успішну авторизацію
- ✅ Правильно обробляє помилки авторизації
- ✅ Редирект на фронтенд з параметрами `oauth=success&provider=facebook` або `oauth=error&provider=facebook`

### ✅ 4. API Gateway

**Файл:** `api-gateway/src/app/app.controller.ts`

**Endpoints:**
- ✅ `GET /api/auth/facebook` - проксує до `user-auth-service`
- ✅ `GET /api/auth/facebook/redirect` - проксує callback з query параметрами

**Логіка:**
- ✅ Використовує `USER_AUTH_SERVICE_URL` для проксування
- ✅ Правильно передає query параметри від Facebook

### ✅ 5. Auth Service

**Файл:** `user-auth-service/src/auth/auth.service.ts`

**Метод `findOrCreateUserByProvider`:**
- ✅ Знаходить або створює `ProviderEntity` з `externalProviderId` та `name: 'facebook'`
- ✅ Знаходить або створює `UserEntity` пов'язаний з провайдером
- ✅ Генерує JWT токени (access + refresh)
- ✅ Зберігає refresh token hash в базі даних
- ✅ Встановлює HTTP-only cookies з токенами
- ✅ Встановлює `isEmailConfirmed: true` для OAuth користувачів

**Обробка профілю:**
- ✅ Використовує `profile.id` для `externalProviderId`
- ✅ Використовує `profile.emails[0].value` для email
- ✅ Підтримує обидва формати `name`:
  - Рядок (Facebook може повертати `name` як рядок)
  - Об'єкт з `givenName`/`familyName` (Google формат)
- ✅ Правильно обробляє відсутність email

### ✅ 6. Auth Module

**Файл:** `user-auth-service/src/auth/auth.module.ts`

**Реєстрація:**
- ✅ `FacebookStrategy` додано до `providers`
- ✅ `OAuthController` додано до `controllers`
- ✅ `PassportModule` налаштований правильно

## Потенційні проблеми та рішення

### ✅ Вирішено: Структура name в Facebook profile

**Проблема:** Facebook може повертати `name` як рядок замість об'єкта `{ givenName, familyName }`.

**Рішення:** Код тепер підтримує обидва формати:
```typescript
let userName: string | null = null;
if (name) {
  if (typeof name === 'string') {
    userName = name;
  } else if (name.givenName) {
    userName = name.givenName;
  } else if (name.familyName) {
    userName = name.familyName;
  }
}
```

### ⚠️ Проблема 1: Email може бути відсутній

Facebook може не повертати email, якщо користувач не надав дозвіл.

**Поточний код:**
```typescript
email: emails?.[0]?.value || null,
```

**Рішення:** Код вже обробляє відсутність email правильно (встановлює `null`).

### ⚠️ Проблема 3: Facebook App налаштування

Переконайтеся, що в Facebook App налаштуваннях:
- ✅ Додано Valid OAuth Redirect URIs:
  - Development: `http://localhost:4200/api/auth/facebook/redirect`
  - Production: `https://yourdomain.com/api/auth/facebook/redirect`
- ✅ Додано Privacy Policy URL (якщо потрібно):
  - `http://localhost:3000/uk/policy` або `http://localhost:3000/en/policy`
- ✅ Додано Terms of Service URL (якщо потрібно)

## Як отримати Facebook OAuth credentials

1. **Перейдіть до Facebook Developers:**
   - https://developers.facebook.com/apps/

2. **Створіть новий App:**
   - Натисніть "Create App"
   - Виберіть тип: "Consumer" або "Business"
   - Заповніть назву та контактну інформацію

3. **Додайте Facebook Login продукт:**
   - Перейдіть до "Add Product"
   - Знайдіть "Facebook Login" та натисніть "Set Up"

4. **Налаштуйте Facebook Login:**
   - Перейдіть до "Settings" > "Basic"
   - Додайте "App Domains" (якщо потрібно)
   - Перейдіть до "Settings" > "Facebook Login" > "Settings"
   - Додайте Valid OAuth Redirect URIs:
     - `http://localhost:4200/api/auth/facebook/redirect` (development)
     - `https://yourdomain.com/api/auth/facebook/redirect` (production)

5. **Отримайте credentials:**
   - Перейдіть до "Settings" > "Basic"
   - Скопіюйте "App ID" → `FACEBOOK_APP_ID`
   - Скопіюйте "App Secret" → `FACEBOOK_APP_SECRET`

## Тестування Facebook OAuth

### 1. Перевірка endpoints:

```bash
# Перевірка ініціації OAuth
curl -I http://localhost:4200/api/auth/facebook
# Має повернути 302 редирект на Facebook

# Перевірка callback (після авторизації на Facebook)
# Facebook автоматично перенаправить на callback URL
```

### 2. Перевірка ENV змінних:

```bash
# Переконайтеся, що всі змінні встановлені
echo $FACEBOOK_APP_ID
echo $FACEBOOK_APP_SECRET
echo $FACEBOOK_CALLBACK_URL
echo $FRONTEND_URL
```

### 3. Перевірка логів:

Після спроби авторизації перевірте логи:
- `user-auth-service` - має показати створення/знаходження користувача
- `api-gateway` - має показати проксування запитів

## Висновок

✅ **Facebook OAuth flow повністю налаштований та готовий до використання**

Всі компоненти на місці:
- ✅ ENV змінні
- ✅ Facebook Strategy
- ✅ OAuth Controller
- ✅ API Gateway endpoints
- ✅ Auth Service обробка

**Рекомендації:**
1. Перевірте структуру `name` в Facebook profile (може бути рядок)
2. Переконайтеся, що Facebook App правильно налаштований
3. Додайте Privacy Policy URL в Facebook App налаштуваннях
4. Протестуйте повний flow від кнопки до редиректу
