import { describe, it, expect } from 'vitest';

describe('geohash utilities', () => {
  it('encodes coordinates to geohash', () => {
    // Test inline since pygeohash may not be installed in test env
    const pygeohash = require('pygeohash');
    const hash = pygeohash.encode(18.5134, 73.8407, 7);
    expect(typeof hash).toBe('string');
    expect(hash.length).toBe(7);
  });

  it('checks distance within radius', () => {
    // Same location = distance 0
    const lat1 = 18.5134, lng1 = 73.8407;
    const lat2 = 18.5134, lng2 = 73.8407;
    const { is_within_radius } = require('../app/utils/geohash');
    expect(is_within_radius(lat1, lng1, lat2, lng2, 50)).toBe(true);
  });
});