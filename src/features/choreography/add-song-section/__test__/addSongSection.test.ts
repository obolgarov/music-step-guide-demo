import { describe, expect, it } from 'vitest';
import { Choreography } from '@/domain/choreography';
import { InMemoryKeyValueStore } from '@/infrastructure/storage';
import { ChoreographyRepository } from '../../data/ChoreographyRepository';
import { addSongSection, proposeSongSectionTimes } from '../addSongSection';

const withSections = Choreography.empty('track')
  .addSongSection({ name: 'Intro', start: 0, end: 12 })
  .addSongSection({ name: 'Chorus', start: 40, end: 70 });

describe('addSongSection', () => {
  it('adds the song section and saves the choreography', async () => {
    const repository = new ChoreographyRepository(new InMemoryKeyValueStore(), []);

    const updated = await addSongSection(repository, withSections, {
      name: 'Verse',
      start: 12,
      end: 40,
    });

    expect(updated.songSections.map((section) => section.name)).toEqual([
      'Intro',
      'Verse',
      'Chorus',
    ]);
    expect((await repository.getChoreography('track')).songSections).toHaveLength(3);
  });
});

describe('proposeSongSectionTimes', () => {
  it('starts at the playhead and ends where the next song section starts', () => {
    expect(proposeSongSectionTimes(withSections, 15.04, 200)).toEqual({ start: 15, end: 40 });
  });

  it('ends at the end of the track after the last song section', () => {
    expect(proposeSongSectionTimes(withSections, 80, 200)).toEqual({ start: 80, end: 200 });
  });

  it('ends 15 seconds later when the track length is not known yet', () => {
    expect(proposeSongSectionTimes(withSections, 80, undefined)).toEqual({ start: 80, end: 95 });
  });

  it('always ends at least a second after it starts', () => {
    expect(proposeSongSectionTimes(withSections, 199.5, 200)).toEqual({ start: 199.5, end: 200.5 });
  });
});
