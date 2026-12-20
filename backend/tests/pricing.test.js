import { describe, expect, it } from 'vitest';
import { dropPercent, isPriceDrop, latestPriceChange, pricePerSqm } from '../utils/pricing.js';
import { buildPropertyFilter, buildSort } from '../utils/propertyQuery.js';

describe('reguli de business (funcții pure)', () => {
  it('calculează prețul pe m² și tratează datele invalide', () => {
    expect(pricePerSqm(150_000, 60)).toBe(2500);
    expect(pricePerSqm(100, 0)).toBeNull();
    expect(pricePerSqm(-5, 10)).toBeNull();
  });

  it('detectează scăderea de preț și procentul', () => {
    expect(isPriceDrop(100, 90)).toBe(true);
    expect(isPriceDrop(90, 100)).toBe(false);
    expect(dropPercent(200_000, 190_000)).toBe(5);
    expect(latestPriceChange([{ price: 100 }, { price: 80, changedAt: 'x' }])).toMatchObject({ previousPrice: 100, direction: 'down', percent: 20 });
    expect(latestPriceChange([{ price: 100 }])).toBeNull();
  });

  it('construiește filtrul MongoDB doar pentru anunțuri publicate', () => {
    const f = buildPropertyFilter({ minPrice: 10, maxRooms: 3, city: 'Cluj (test)' });
    expect(f.status).toBe('published');
    expect(f.price).toEqual({ $gte: 10 });
    expect(f.rooms).toEqual({ $lte: 3 });
    expect(f['address.city'].test('cluj (TEST)')).toBe(true); // regex escapat, fără diferențe de majuscule
    expect(buildSort('unknown')).toEqual(buildSort('newest'));
  });
});
