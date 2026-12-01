import { readFile, writeFile } from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile(new URL('../career-data.js', import.meta.url), 'utf8');
const context = { window: {} };
vm.runInNewContext(source, context, { timeout: 1000 });
const output = {};
for (const language of ['ja', 'en']) {
  output[language] = context.window.CAREER_EXPLORER[language].map(({ id, name, date, role, place, summary, facets }) => ({
    id, name, date, role, place, summary,
    evidence: Object.values(facets).flatMap(facet => facet.bullets)
  }));
}
await writeFile(new URL('../api/_lib/knowledge.json', import.meta.url), JSON.stringify(output, null, 2) + '\n');
