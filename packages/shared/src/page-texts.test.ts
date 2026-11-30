import { describe, expect, it } from 'vitest';
import { isOptionalPageText, isPageTextKey, legalBodyKey, legalPages, pageTextFields, pageTextGroups, pageTextKeys, pageTextKinds } from './page-texts.js';

describe('the page texts staff can edit', () => {
  it('has unique keys and unique group ids', () => {
    expect(new Set(pageTextKeys).size).toBe(pageTextKeys.length);
    expect(new Set(pageTextGroups.map((group) => group.id)).size).toBe(pageTextGroups.length);
  });

  it('only uses the kinds the Staff Portal has a name for, with at least one row', () => {
    for (const item of pageTextFields) {
      expect(pageTextKinds, item.key).toContain(item.kind);
      expect(item.rows, item.key).toBeGreaterThanOrEqual(1);
    }
  });

  it('numbers the items of a list from 1, two fields (title and text) each', () => {
    const why = pageTextGroups.find((group) => group.id === 'home-why')!;
    const numbered = why.fields.filter((item) => item.item !== undefined);
    expect(numbered.map((item) => item.item)).toEqual([1, 1, 2, 2, 3, 3, 4, 4]);
    expect(why.itemLabel).toBe('item');
    expect(pageTextGroups.find((group) => group.id === 'home-how')?.itemLabel).toBe('step');
  });

  it('knows its keys, and nothing else', () => {
    expect(isPageTextKey('why.items.licensed.title')).toBe(true);
    expect(isPageTextKey('aboutPage.quote')).toBe(true);
    expect(isPageTextKey('footer.terms')).toBe(false);
    expect(isPageTextKey('')).toBe(false);
  });

  it('has one empty-able document per legal page, and no other field may be emptied', () => {
    expect(legalPages.map(legalBodyKey)).toEqual(['legal.terms.body', 'legal.privacy.body', 'legal.refunds.body']);
    for (const item of pageTextFields) expect(isOptionalPageText(item.key), item.key).toBe(item.key.startsWith('legal.'));
  });
});
