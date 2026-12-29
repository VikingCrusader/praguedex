// Writes src/utils/areaPreviews.json (see src/utils/areaPreviews.js).
// Run after editing an area guide: npm run generate:areaPreviews
import { writeFileSync } from 'fs';
import { buildAreaPreviews } from '../src/utils/areaPreviews.js';

const data = buildAreaPreviews();
writeFileSync(new URL('../src/utils/areaPreviews.json', import.meta.url), `${JSON.stringify(data, null, 1)}\n`);
console.log(`areaPreviews.json: ${Object.values(data).map(d => Object.keys(d).length).join(' + ')} areas`);
