# Приклад використання простого pipeline

## Варіант 1: Заміна основного pipeline

```bash
# Збережіть оригінальний pipeline
mv .gitlab-ci.yml .gitlab-ci-full.yml

# Використовуйте простий pipeline
cp .gitlab-ci-simple.yml .gitlab-ci.yml
```

## Варіант 2: Включення в основний pipeline

Додайте в основний `.gitlab-ci.yml`:

```yaml
# В кінці файлу .gitlab-ci.yml
include:
  - local: '.gitlab-ci-simple.yml'
```

## Варіант 3: Умовне включення

```yaml
# В .gitlab-ci.yml
include:
  - local: '.gitlab-ci-simple.yml'
    rules:
      - if: '$SIMPLE_PIPELINE == "true"'
```

## Варіант 4: Створення окремого pipeline

Створіть новий файл `.gitlab-ci-basic.yml`:

```yaml
# .gitlab-ci-basic.yml
include:
  - local: '.gitlab-ci-simple.yml'

# Додаткові прості завдання
deploy-simple:
  stage: deploy
  script:
    - echo "Простий деплой"
    - echo "Копіювання файлів..."
    - cp -r dist/* /var/www/html/ || echo "Деплой завершився з помилками"
  rules:
    - if: '$CI_COMMIT_BRANCH == "main"'
```

## Запуск pipeline

### Через GitLab UI

1. Перейдіть в CI/CD → Pipelines
2. Натисніть "Run pipeline"
3. Виберіть гілку
4. Додайте змінні (опціонально)

### Через Git

```bash
# Push змін до репозиторію
git add .
git commit -m "feat: додано простий pipeline"
git push origin main
```

### Через API

```bash
curl -X POST \
  -F token=$CI_JOB_TOKEN \
  -F ref=main \
  -F "variables[SIMPLE_PIPELINE]=true" \
  https://gitlab.com/api/v4/projects/$CI_PROJECT_ID/pipeline
```

## Перевірка результатів

### В GitLab UI

1. Перейдіть в CI/CD → Pipelines
2. Виберіть pipeline
3. Переглядайте логи кожного завдання
4. Завантажте артефакти

### Артефакти

- **coverage/** - Звіти покриття коду
- **dist/** - Зібрані файли проекту

## Налаштування для різних середовищ

### Development

```yaml
variables:
  NODE_ENV: development
  SIMPLE_PIPELINE: 'true'
```

### Staging

```yaml
variables:
  NODE_ENV: staging
  SIMPLE_PIPELINE: 'true'
```

### Production

```yaml
variables:
  NODE_ENV: production
  SIMPLE_PIPELINE: 'false' # Використовуйте повний pipeline
```

## Troubleshooting

### Помилка встановлення залежностей

```bash
# Перевірте версію Node.js
node --version

# Очистіть кеш
npm cache clean --force
```

### Помилка тестів

```bash
# Запустіть тести локально
npm run test

# Перевірте конфігурацію Jest
cat jest.config.ts
```

### Помилка збірки

```bash
# Запустіть збірку локально
npm run build

# Перевірте конфігурацію Nx
cat nx.json
```

## Розширення простого pipeline

### Додавання нових завдань

```yaml
# В .gitlab-ci-simple.yml
security-scan:
  stage: security
  script:
    - echo "Сканування безпеки..."
    - npm audit || echo "Знайдено вразливості"
  rules:
    - if: '$CI_PIPELINE_SOURCE == "push"'
```

### Додавання нотифікацій

```yaml
notify-success:
  stage: notify
  script:
    - echo "Pipeline успішно завершено!"
  rules:
    - if: '$CI_PIPELINE_SOURCE == "push"'
      when: on_success
```
