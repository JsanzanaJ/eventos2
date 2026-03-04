import { describe, expect, it } from 'vitest';
import { GET } from '@/app/api/events/route';

describe('GET /api/events', () => {
  it('es una función', () => {
    expect(typeof GET).toBe('function');
  });
});
