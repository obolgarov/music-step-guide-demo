import { fireEvent, screen, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AppDependencies } from '@/app/createDependencies';
import { Choreography } from '@/domain/choreography';
import {
  createTestDependencies,
  renderWithDependencies,
} from '@/test-support/renderWithDependencies';
import CatalogPage from '../CatalogPage.svelte';

let dependencies: AppDependencies;

async function renderCatalog() {
  renderWithDependencies(CatalogPage, {}, dependencies);
  await screen.findByRole('list', { name: 'Dance steps' });
}

function stepList() {
  return screen.getByRole('list', { name: 'Dance steps' });
}

function stepNames() {
  return within(stepList())
    .getAllByRole('article')
    .map((card) => card.getAttribute('aria-label'));
}

async function openMenuItem(danceStepName: string, item: string) {
  await userEvent.click(screen.getByRole('button', { name: `Actions for ${danceStepName}` }));
  await userEvent.click(screen.getByRole('menuitem', { name: item }));
}

async function addDanceStep(name: string, imageLink = 'https://example.com/spin.png') {
  await userEvent.click(screen.getByRole('button', { name: '+ Add dance step' }));
  const editor = screen.getByRole('dialog', { name: 'Add dance step' });
  await userEvent.type(within(editor).getByLabelText('Name'), name);
  await userEvent.type(within(editor).getByLabelText('Description'), 'Turn on the spot.');
  await userEvent.type(within(editor).getByLabelText('Image link'), imageLink);
  await userEvent.click(within(editor).getByRole('button', { name: 'Add dance step' }));
  await vi.waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
}

describe('CatalogPage', () => {
  beforeEach(async () => {
    dependencies = await createTestDependencies();
  });

  it('lists every dance step in one list, without telling built-in steps apart', async () => {
    await renderCatalog();

    expect(within(stepList()).getByRole('article', { name: 'Salida' })).toBeInTheDocument();
    expect(screen.queryByText(/built-in/i)).not.toBeInTheDocument();
  });

  it('searches names and descriptions', async () => {
    await renderCatalog();

    await userEvent.type(screen.getByLabelText('Search steps'), 'whip');

    expect(stepNames()).toEqual(['Boleo']);
  });

  it('says so when no step matches the search', async () => {
    await renderCatalog();

    await userEvent.type(screen.getByLabelText('Search steps'), 'zzz');

    expect(screen.getByText('No steps match.')).toBeVisible();
  });

  it('adds a dance step, with a preview of its image', async () => {
    await renderCatalog();

    await userEvent.click(screen.getByRole('button', { name: '+ Add dance step' }));
    const editor = screen.getByRole('dialog', { name: 'Add dance step' });
    expect(within(editor).getByRole('button', { name: 'Add dance step' })).toBeDisabled();
    await userEvent.type(within(editor).getByLabelText('Name'), 'Spin');
    await userEvent.type(within(editor).getByLabelText('Image link'), 'not a link');
    expect(within(editor).getByText('Enter a web address starting with https://')).toBeVisible();
    expect(within(editor).getByRole('button', { name: 'Add dance step' })).toBeDisabled();

    await userEvent.clear(within(editor).getByLabelText('Image link'));
    await userEvent.type(
      within(editor).getByLabelText('Image link'),
      'https://example.com/spin.png',
    );
    expect(within(editor).getByRole('img', { name: 'Image preview' })).toHaveAttribute(
      'src',
      'https://example.com/spin.png',
    );
    await userEvent.click(within(editor).getByRole('button', { name: 'Add dance step' }));

    expect(await within(stepList()).findByRole('article', { name: 'Spin' })).toBeInTheDocument();
    expect(stepNames().at(-1)).toBe('Spin');
    expect((await dependencies.danceStepRepository.listDanceSteps()).map((s) => s.name)).toContain(
      'Spin',
    );
  });

  it("explains in the preview when the image can't be loaded", async () => {
    await renderCatalog();

    await userEvent.click(screen.getByRole('button', { name: '+ Add dance step' }));
    await userEvent.type(screen.getByLabelText('Image link'), 'https://example.com/missing.png');
    await fireEvent.error(screen.getByRole('img', { name: 'Image preview' }));

    expect(screen.getByText("The image couldn't be loaded. Check the link.")).toBeVisible();
  });

  it('edits a dance step', async () => {
    await renderCatalog();
    await addDanceStep('Spin');

    await openMenuItem('Spin', 'Edit');
    const editor = screen.getByRole('dialog', { name: 'Edit dance step' });
    expect(within(editor).getByLabelText('Description')).toHaveValue('Turn on the spot.');
    await userEvent.clear(within(editor).getByLabelText('Name'));
    await userEvent.type(within(editor).getByLabelText('Name'), 'Fast spin');
    await userEvent.click(within(editor).getByRole('button', { name: 'Save' }));

    expect(
      await within(stepList()).findByRole('article', { name: 'Fast spin' }),
    ).toBeInTheDocument();
  });

  it('edits a built-in dance step, which keeps its place but has no delete', async () => {
    await renderCatalog();

    await userEvent.click(screen.getByRole('button', { name: 'Actions for Salida' }));
    expect(screen.queryByRole('menuitem', { name: 'Delete' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('menuitem', { name: 'Edit' }));
    const editor = screen.getByRole('dialog', { name: 'Edit dance step' });
    await userEvent.clear(within(editor).getByLabelText('Name'));
    await userEvent.type(within(editor).getByLabelText('Name'), 'Opening');
    await userEvent.click(within(editor).getByRole('button', { name: 'Save' }));

    expect(await within(stepList()).findByRole('article', { name: 'Opening' })).toBeInTheDocument();
    expect(stepNames().indexOf('Opening')).toBe(2);
    expect(await dependencies.danceStepRepository.findDanceStep('salida')).toMatchObject({
      name: 'Opening',
    });
  });

  it('deletes a dance step that is not used anywhere', async () => {
    await renderCatalog();
    await addDanceStep('Spin');

    await openMenuItem('Spin', 'Delete');
    const confirmation = await screen.findByRole('dialog', { name: 'Delete “Spin”?' });
    expect(within(confirmation).getByText("It isn't used in any track.")).toBeVisible();
    await userEvent.click(within(confirmation).getByRole('button', { name: 'Delete' }));

    await vi.waitFor(() =>
      expect(within(stepList()).queryByRole('article', { name: 'Spin' })).not.toBeInTheDocument(),
    );
  });

  it('warns which tracks use a dance step, and keeps those steps as unnamed steps', async () => {
    await renderCatalog();
    await addDanceStep('Spin');
    const spin = (await dependencies.danceStepRepository.listDanceSteps()).find(
      (danceStep) => danceStep.name === 'Spin',
    )!;
    const danzarin = await dependencies.choreographyRepository.getChoreography('danzarin');
    await dependencies.choreographyRepository.saveChoreography(
      danzarin.addStep({ at: 70, danceStepId: spin.id }).addStep({ at: 75, danceStepId: spin.id }),
    );

    await openMenuItem('Spin', 'Delete');
    const confirmation = await screen.findByRole('dialog', { name: 'Delete “Spin”?' });
    expect(within(confirmation).getByRole('listitem')).toHaveTextContent(
      'Sexteto Mayor – Danzarín (2 steps)',
    );
    expect(within(confirmation).getByText(/stay where they are, as unnamed steps/)).toBeVisible();
    await userEvent.click(within(confirmation).getByRole('button', { name: 'Delete' }));

    await vi.waitFor(async () =>
      expect(await dependencies.danceStepRepository.findDanceStep(spin.id)).toBeUndefined(),
    );
    const updated: Choreography =
      await dependencies.choreographyRepository.getChoreography('danzarin');
    expect(updated.countStepsUsing(spin.id)).toBe(0);
    expect(updated.steps.filter((step) => step.at === 70 || step.at === 75)).toEqual([
      expect.not.objectContaining({ danceStepId: expect.anything() }),
      expect.not.objectContaining({ danceStepId: expect.anything() }),
    ]);
  });
});
