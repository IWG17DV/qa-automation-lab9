const fs = require('node:fs');
const path = require('node:path');

const reportDir = process.env.PLAYWRIGHT_JSON_DIR || 'json-report';
const root = path.resolve(process.cwd(), reportDir);
const summaryFile = process.env.GITHUB_STEP_SUMMARY;

function findJsonFiles(directory) {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const absolute = path.join(directory, entry.name);
    return entry.isDirectory()
      ? findJsonFiles(absolute)
      : entry.name.endsWith('.json') ? [absolute] : [];
  });
}

function walk(value, context, visitor) {
  if (!value || typeof value !== 'object') return;

  const location = value.location || context.location || {};
  const nextContext = {
    title: value.title || context.title,
    location: {
      file: location.file || value.file || context.location?.file,
      line: location.line || value.line || context.location?.line,
    },
  };

  visitor(value, nextContext);

  for (const child of Object.values(value)) {
    if (Array.isArray(child)) {
      child.forEach((item) => walk(item, nextContext, visitor));
    } else {
      walk(child, nextContext, visitor);
    }
  }
}

const flaky = new Map();

for (const file of findJsonFiles(root)) {
  let report;
  try {
    report = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    console.log(`Пропущено неприпустимий JSON-звіт: ${path.relative(process.cwd(), file)}`);
    continue;
  }

  walk(report, { location: {} }, (value, context) => {
    if (!value || !Array.isArray(value.results)) return;

    const results = value.results;
    const firstFailure = results.find((result) => result.status !== 'passed');
    const laterPass = firstFailure
      ? results.slice(results.indexOf(firstFailure) + 1).some((result) => result.status === 'passed')
      : false;
    const explicitlyFlaky = value.status === 'flaky' || value.results.some((result) => result.status === 'flaky');
    if (!laterPass && !explicitlyFlaky) return;

    const title = value.title || value.name || context.title || 'Без назви';
    const location = value.location || context.location || {};
    const fileName = location.file || value.file || 'невідомий файл';
    const line = location.line || value.line || 0;
    const key = `${title}|${fileName}|${line}`;
    const current = flaky.get(key);
    const attempts = results.length;
    if (!current || attempts > current.attempts) {
      flaky.set(key, { title, fileName, line, attempts });
    }
  });
}

const lines = ['## Нестабільні (flaky) тестові сценарії'];
if (flaky.size === 0) {
  lines.push('- Flaky-тестів не знайдено');
} else {
  for (const item of [...flaky.values()].sort((a, b) => a.title.localeCompare(b.title))) {
    const location = `${item.fileName}${item.line ? `:${item.line}` : ''}`;
    const line = `- ${item.title} — ${location} — спроб: ${item.attempts}`;
    lines.push(line);
    console.log(line);
  }
}

const markdown = `${lines.join('\n')}\n`;
console.log(markdown);
if (summaryFile) fs.appendFileSync(summaryFile, markdown);
