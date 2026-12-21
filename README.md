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

## Лабораторна № 10 — засоби ШІ в тестуванні

До репозиторію додано навчальну чисту функцію `src/discount.ts` і її
специфікаційні перевірки в `tests/discount-experiment.spec.ts`. Перевірки
виконуються на наявному Playwright Test runner; Vitest та інші залежності не
додавалися. Три окремі розмови з асистентом у цьому середовищі недоступні,
тому варіант V у тестах позначений як локальна навчальна реконструкція,
а не як відповідь асистента; локальні приклади A/B зафіксовано лише як
експерименти у звіті.

`tests/login.spec.ts` перевіряє відмову у вході з невідомим користувачем,
`tests/seed.spec.ts` є початковим сценарієм для дослідження The Internet, а
`tests/visual.spec.ts` порівнює стабільну сторінку `/dropdown` зі знімком
`tests/visual.spec.ts-snapshots/dropdown-chromium-darwin.png`. Знімок треба
створювати й порівнювати в одному середовищі:

```bash
npx playwright test tests/visual.spec.ts --update-snapshots
npx playwright test tests/visual.spec.ts
```

Файл `tests/data/tricky-last-names.json` містить статичні крайові значення.
У налаштованому об’єкті тестування немає checkout-сценарію Swag Labs, тому
дані не під’єднані до фальшивої форми; вони не генеруються під час тестового
прогону.

`npx playwright init-agents --loop=vscode` створив визначення ролей у
`.github/agents/` та налаштування MCP у `.vscode/mcp.json`. Агентські розмови
не запускалися в цьому середовищі; згенеровані planner/generator/healer не
видаються за виконані результати. Проєкт тестує зовнішній сайт, а не
власний сервіс: тут немає API застосунку, тому API-рівень у межах цієї роботи
не додано.

Для перевірки стабільності використовуйте:

```bash
npx playwright test --repeat-each=5 --workers=4
```

У перевірках цієї гілки повний набір має наявний до змін збій: тест суми в
`tests/tables.spec.ts` очікує `252`, тоді як сторінка повертає `251`. У
п’ятиразовому прогоні також один раз нестабільно відпрацював наявний тест
сортування таблиці. Ці попередні перевірки не змінювалися.
