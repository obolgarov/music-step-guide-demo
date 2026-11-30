import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import TimeInput from '../ui/TimeInput.svelte';

function renderTimeInput(props: { value?: number; min?: number; max?: number } = {}) {
  render(TimeInput, { props: { label: 'Time', value: 18.3, ...props } });
  return screen.getByLabelText('Time');
}

describe('TimeInput', () => {
  it('shows the time with tenths', () => {
    expect(renderTimeInput()).toHaveValue('0:18.3');
  });

  it('nudges by tenths and whole seconds', async () => {
    const input = renderTimeInput();

    await userEvent.click(screen.getByRole('button', { name: 'Time: later by 1 second' }));
    expect(input).toHaveValue('0:19.3');
    await userEvent.click(
      screen.getByRole('button', { name: 'Time: earlier by a tenth of a second' }),
    );
    expect(input).toHaveValue('0:19.2');
  });

  it('takes a typed time when Enter is pressed or the field is left', async () => {
    const input = renderTimeInput();

    await userEvent.clear(input);
    await userEvent.type(input, '1:05{Enter}');
    expect(input).toHaveValue('1:05.0');

    await userEvent.clear(input);
    await userEvent.type(input, '42.5');
    await userEvent.tab();
    expect(input).toHaveValue('0:42.5');
  });

  it('explains a typed value that is not a time', async () => {
    const input = renderTimeInput();

    await userEvent.clear(input);
    await userEvent.type(input, 'soon{Enter}');

    expect(screen.getByRole('alert')).toHaveTextContent('Enter a time like');
    expect(input).toHaveAttribute('aria-invalid', 'true');
  });

  it('stays between min and max', async () => {
    const input = renderTimeInput({ value: 0.5, max: 10 });

    await userEvent.click(screen.getByRole('button', { name: 'Time: earlier by 1 second' }));
    expect(input).toHaveValue('0:00.0');

    await userEvent.clear(input);
    await userEvent.type(input, '99{Enter}');
    expect(input).toHaveValue('0:10.0');
  });
});
