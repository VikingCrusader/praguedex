import saved from '../utils/areaPreviews.json';
import { buildAreaPreviews } from '../utils/areaPreviews.js';
import { AREA_GUIDE_KEYS, areaFromSlug, areaSlug } from '../utils/areaGuides/index.js';

it('is up to date (if not: npm run generate:areaPreviews)', () => {
  expect(saved).toEqual(buildAreaPreviews());
});

it('gives every area a link name of its own that leads back to it', () => {
  for (const kind of ['district', 'quarter']) {
    for (const value of AREA_GUIDE_KEYS[kind]) {
      expect(areaSlug(value)).toMatch(/^[a-z0-9-]+$/);
      expect(areaFromSlug(kind, areaSlug(value))).toBe(value);
    }
  }
});
