import { describe, expect, it } from 'vitest';
import { haversineKm } from '@/lib/utils';

describe('haversineKm', () => {
  it('calcula distancia aproximada entre dos puntos', () => {
    const km = haversineKm(-39.81, -73.24, -39.82, -73.25);
    expect(km).toBeGreaterThan(1);
    expect(km).toBeLessThan(3);
  });
});
