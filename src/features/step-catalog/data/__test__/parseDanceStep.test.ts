import { describe, expect, it } from 'vitest';
import { InvalidDataError } from '@/shared/dataChecks';
import { parseDanceStep } from '../parseDanceStep';

describe('parseDanceStep', () => {
  it('parses a dance step; the description is optional', () => {
    expect(
      parseDanceStep(
        { id: 's', name: 'Spin', image: { kind: 'url', url: 'spin.png' } },
        'built-in',
      ),
    ).toEqual({
      id: 's',
      name: 'Spin',
      description: '',
      image: { kind: 'url', url: 'spin.png' },
      origin: 'built-in',
    });
  });

  it('rejects unknown image kinds', () => {
    expect(() =>
      parseDanceStep({ id: 's', name: 'Spin', image: { kind: 'video' } }, 'user'),
    ).toThrow(InvalidDataError);
  });
});
