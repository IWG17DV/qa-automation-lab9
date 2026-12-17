# Лабораторна № 9 — Контейнеризація та CI/CD

Проєкт автоматиує тестування вебзастосунку The Internet через Playwright.
Номер варіанта: **10 — автоматичне визначення нестабільних (flaky) тестів**.

## Посилання

- Репозиторій: https://github.com/IWG17DV/qa-automation-lab9
- GitHub Actions: https://github.com/IWG17DV/qa-automation-lab9/actions
- Успішний прогін № 50103483156:
  https://github.com/IWG17DV/qa-automation-lab9/actions/runs/50103483156

## Docker

Docker-образ збирається на офіційній версії Playwright, що точно відповідає
`@playwright/test` у `package.json`:

```bash
docker build -t lab9-tests .
docker run --rm \
  -v "$(pwd)/playwright-report:/app/playwright-report" \
  -v "$(pwd)/test-results:/app/test-results" \
  lab9-tests
```

Монтування робить HTML-звіт, screenshots і traces доступними після зупинки контейнера.

## Команди тестування

```bash
npm ci
npx playwright test
npm run test:smoke
npx playwright test --grep-invert @smoke
npx playwright test --shard=1/4
npm run allure:generate
npm run allure:open
npm run analyze:flaky
```

## Smoke-тести

До smoke-набору належить 3–5 критичних сценаріїв із тегом `@smoke`:

- вибір значення у dropdown;
- очікувана кількість рядків таблиці;
- завантаження файлу;
- динамічне завантаження контенту.

## Шардування

Повний набор розділений на чотири шарди матрицею GitHub Actions.
Кожен shard публікує окремі `blob-*`, `json-*`, `allure-*` та
`test-results-*` артефакти. Job `report` завжди завантажує blob-звіти та
об’єднує їх у єдиний HTML-звіт.

## Аналіз flaky-тестів

Regression job запускає кожен shard із JSON Reporter.
Після завершення всі JSON-файли завантажуються job `analyze-flaky`.
Скрипт [scripts/analyze-flaky.cjs](scripts/analyze-flaky.cjs):

1. шукає всі JSON-звіти;
2. перевіряє список `results` кожного тесту;
3. визначає flaky, якщо перша спроба впала, а наступна пройшла;
4. додатково враховує явний `status: flaky`;
5. виводить назву, файл, рядок і кількість спроб у log та `$GITHUB_STEP_SUMMARY`.

Флаки не використовуються як примусове падіння CI.

## GitHub Actions

Схема залежностей:

```text
quick -> smoke -> regression -> report
                            -> analyze-flaky
```

Для branch protection у GitHub налаштуй для `main` required status checks
лише для `quick` і `smoke`. Job `regression` не має робити merge blocking.

## Артефакти після падіння

- `full-report` — об’єднаний HTML-звіт;
- `all-traces` — traces і output-директорії;
- `test-results-*` — screenshots і trace-файли кожного shard;
- `allure-report` — Allure-звіт;
- `smoke-report` і `smoke-test-results` — артефакти smoke job.
