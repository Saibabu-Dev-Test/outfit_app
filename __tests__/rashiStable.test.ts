import { computeJathakam, pickRashi } from '../src/utils/jathakam';
import { astroChartFor } from '../src/services/birthProfile';
import { rashiIndex } from '../src/utils/astro';

// The user's rashi must never change between opens, days or screens
describe('rashi stays fixed', () => {
  const p = { name: 'Sai', dob: '1997-11-22', timeOfBirth: '', placeOfBirth: 'Hyderabad' };

  it('same answer on different days', () => {
    const a = astroChartFor(p, Date.UTC(2026, 0, 1))!;
    const b = astroChartFor(p, Date.UTC(2026, 11, 8))!;
    expect(a.rashi).toBe(b.rashi);
  });

  it('a saved rashi from another day of the Moon is ignored', () => {
    const j = computeJathakam(p)!;
    const wrong = (j.rashi + 6) % 12;
    expect(pickRashi(j, wrong)).toBe(j.rashi);
  });

  it('with no birth time, a saved rashi the Moon was in that day is kept', () => {
    const j = computeJathakam(p)!;
    for (const r of j.rashiChoices) expect(pickRashi(j, r)).toBe(r);
    expect(j.rashiChoices).toContain(j.rashi);
  });

  it('with a birth time only the computed rashi counts', () => {
    const j = computeJathakam({ ...p, timeOfBirth: '06:30 AM' })!;
    expect(j.rashiChoices).toEqual([j.rashi]);
  });

  it('stored chart matches pickRashi', () => {
    const c = astroChartFor({ ...p, rashi: 'Simha (Leo)' })!;
    const j = computeJathakam(p)!;
    expect(c.rashiIndex).toBe(pickRashi(j, rashiIndex('Simha (Leo)')));
  });
});
