import { matchesTrigramSearch } from './trigram-search';

describe('matchesTrigramSearch', () => {
  it('returns true for an empty query', () => {
    expect(matchesTrigramSearch('', 'Мечь урала')).toBe(true);
  });

  it('matches substrings and ignores case and ё', () => {
    expect(matchesTrigramSearch('УРАЛ', 'Мечь урала')).toBe(true);
    expect(matchesTrigramSearch('меч', 'Мечь урала')).toBe(true);
  });

  it('matches typos using trigram similarity', () => {
    expect(matchesTrigramSearch('урала', 'Мечь урла')).toBe(true);
    expect(matchesTrigramSearch('турнир', 'Турнир')).toBe(true);
  });

  it('requires every query token to match', () => {
    expect(matchesTrigramSearch('пермь меч', 'Мечь урала, Пермь')).toBe(true);
    expect(matchesTrigramSearch('пермь самбо', 'Мечь урала, Пермь')).toBe(false);
  });

  it('returns false for unrelated text', () => {
    expect(matchesTrigramSearch('самбо', 'Мечь урала')).toBe(false);
  });
});
