import type { ChoreographyData } from '@/domain/choreography';
import { parseChoreographyData } from './parseChoreographyData';

const defaultChoreographyFiles: Record<string, unknown> = import.meta.glob('./built-in/*.json', {
  eager: true,
  import: 'default',
});

/** The default choreographies of the built-in tracks, one file per track. */
export function loadDefaultChoreographies(): ChoreographyData[] {
  return Object.values(defaultChoreographyFiles).map(parseChoreographyData);
}
