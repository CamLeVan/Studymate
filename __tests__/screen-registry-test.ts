import { SCREEN_REGISTRY } from '../src/registry/screens';

describe('SCREEN_REGISTRY', () => {
  it('covers every Figma screen exactly once in display order', () => {
    expect(SCREEN_REGISTRY).toHaveLength(100);
    expect(new Set(SCREEN_REGISTRY.map((screen) => screen.id)).size).toBe(100);
    expect(SCREEN_REGISTRY.map((screen) => screen.index)).toEqual(
      Array.from({ length: 100 }, (_, index) => index + 1),
    );
  });
});
