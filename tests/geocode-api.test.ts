import { describe, expect, it } from 'vitest';
import { GET } from '@/app/api/geocode/route';

describe('GET /api/geocode', () => {
  it('es una función', () => {
    expect(typeof GET).toBe('function');
  });
});
