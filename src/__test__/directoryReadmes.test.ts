import { describe, expect, it } from 'vitest';

/**
 * Every directory under src/ (except __test__ folders) explains itself in a README.md
 * (plan.md, section 4.5). The READMEs are written and kept up to date by coding agents.
 */
describe('directory READMEs', () => {
  // Lists every file under src/ without loading it.
  const allFiles = Object.keys(import.meta.glob('/src/**/*'));

  const directories = new Set(
    allFiles
      .flatMap(parentDirectories)
      .filter((directory) => !directory.split('/').includes('__test__')),
  );

  it.each([...directories].sort())('%s has a README.md', (directory) => {
    expect(allFiles).toContain(`${directory}/README.md`);
  });
});

/** "/src/a/b/file.ts" -> ["/src", "/src/a", "/src/a/b"] (includes folders that only hold folders). */
function parentDirectories(file: string): string[] {
  const parts = file.split('/').slice(1, -1);
  return parts.map((_part, index) => '/' + parts.slice(0, index + 1).join('/'));
}
