import { describe, expect, it } from 'vitest';
import { applyBannerRows } from './home-banner-sync';
const b = [{ key: 'a', slide: { title: 'A', link: '/a' } }, { key: 'b', slide: { title: 'B', link: '/b' } }];
const extra = (r: any) => ({ title: r.title, link: r.link ?? '' });
describe('applyBannerRows', () => {
  it('keeps built-ins without rows', () => expect(applyBannerRows(b, [], extra).map(s => s.title)).toEqual(['A', 'B']));
  it('hides an inactive slide', () => expect(applyBannerRows(b, [{ builtin_key: 'a', active: false }], extra).map(s => s.title)).toEqual(['B']));
  it('reorders and edits text', () => expect(applyBannerRows(b, [{ builtin_key: 'a', sort_order: 5, title: 'New A' }, { builtin_key: 'b', sort_order: 1 }], extra).map(s => s.title)).toEqual(['B', 'New A']));
  it('adds extra slides with an image', () => expect(applyBannerRows(b, [{ title: 'X', image: 'https://x/y.jpg', sort_order: -1 }, { title: 'NoImg' }], extra).map(s => s.title)).toEqual(['X', 'A', 'B']));
});
