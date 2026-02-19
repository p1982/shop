# GitLab CI Pipeline - Простий режим

## Поточний стан

✅ **Простий pipeline тепер є основним!**

- **Основний файл**: `.gitlab-ci.yml` (простий pipeline)
- **Повний pipeline**: `.gitlab-ci-full.yml` (backup)
- **Спільний файл**: `.gitlab-ci-shared.yml`
- **Оригінальний простий**: `.gitlab-ci-simple.yml`

## Що змінилося

1. **Простий pipeline** тепер є основним (`.gitlab-ci.yml`)
2. **Повний pipeline** збережено як backup (`.gitlab-ci-full.yml`)
3. **Всі інші файли** залишились без змін

## Структура простого pipeline

```
version-check ──┐
                ├──► install-dependencies ──► run-tests ──► build-project
project-structure ──┘
```

### Етапи:

- `version-check` - Перевірка версій
- `install` - Встановлення залежностей
- `test` - Тестування
- `build` - Збірка

### Завдання:

1. **version-check** - Node.js, NPM, Nx, версія проекту
2. **project-structure** - Структура проекту та Nx проекти
3. **install-dependencies** - npm ci з кешуванням
4. **run-tests** - npm run test з артефактами
5. **build-project** - npm run build з артефактами

## Як повернути повний pipeline

Якщо потрібно повернути повний pipeline:

```bash
# Зберегти простий pipeline
mv .gitlab-ci.yml .gitlab-ci-simple-backup.yml

# Повернути повний pipeline
mv .gitlab-ci-full.yml .gitlab-ci.yml
```

## Переваги простого pipeline

- ⚡ **Швидкий** - 7-20 хвилин замість 30-60 хвилин
- 🔧 **Простий** - Легко зрозуміти та налаштувати
- 🛡️ **Надійний** - Базові перевірки без складних умов
- 💾 **З кешуванням** - Прискорює встановлення залежностей
- 📦 **З артефактами** - Зберігає результати тестів та збірки

## Наступні кроки

1. **Push змін** до репозиторію
2. **Перевірити pipeline** в GitLab CI/CD
3. **Переглянути логи** кожного завдання
4. **Завантажити артефакти** якщо потрібно

---

_Pipeline готовий до використання! 🚀_
