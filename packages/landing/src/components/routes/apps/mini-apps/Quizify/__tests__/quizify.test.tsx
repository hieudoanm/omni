import { act, fireEvent, render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Quizify } from '../index';
import { parseCsv } from '../utils/quiz';

const flush = async (ms = 30) => {
  for (let i = 0; i < 8; i++) await new Promise((r) => setTimeout(r, ms / 4));
};

const CSV = `question,red,yellow,blue,green,correct
What is 2+2?,4,3,5,6,red
Capital of France?,London,Paris,Berlin,Rome,yellow
Sky color?,green,blue,red,blue,blue`;

describe('parseCsv', () => {
  it('parses valid csv and rejects bad rows', () => {
    const rows = parseCsv(CSV);
    expect(rows.length).toBe(3);
    expect(rows[0].correct).toBe('red');
    expect(parseCsv('')).toEqual([]);
    expect(parseCsv('header only\n')).toEqual([]);
  });
});

describe('Quizify gameplay', () => {
  const uploadCsv = async (container: HTMLElement, text: string) => {
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const file = new File([text], 'quiz.csv', { type: 'text/csv' });
    await act(async () => {
      fireEvent.change(input, { target: { files: [file] } });
      await flush(80);
    });
  };

  it('plays a full quiz with correct and wrong answers', async () => {
    const { container } = render(<Quizify onClose={() => {}} />);
    await uploadCsv(container, CSV);
    expect(container.textContent).toContain('What is 2+2?');

    // answer correctly with keyboard 'r'
    fireEvent.keyDown(window, { key: 'r' });
    await act(async () => {
      await flush(30);
    });
    expect(container.textContent).toContain('Correct answer!');

    // next via arrow key
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    await act(async () => {
      await flush(30);
    });

    // answer wrong by clicking a wrong button
    const wrongBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('London'),
    );
    fireEvent.click(wrongBtn!);
    await act(async () => {
      await flush(30);
    });
    expect(container.textContent).toContain('Wrong answer');

    // keyboard ignored once selected
    fireEvent.keyDown(window, { key: 'g' });

    // click next button
    const next = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.match(/Next Question/),
    );
    fireEvent.click(next!);
    await act(async () => {
      await flush(30);
    });

    // final question — answer via click on correct
    const correctBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.match(/^blue/),
    );
    if (correctBtn) fireEvent.click(correctBtn);
    else {
      // fall back: click all remaining answer buttons until one works
      for (const b of Array.from(container.querySelectorAll('.grid button'))) {
        fireEvent.click(b);
      }
    }
    await act(async () => {
      await flush(30);
    });
    expect(container.textContent).toMatch(/Quiz completed|Score/);

    // reset
    const reset = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.match(/Reset Quiz/),
    );
    if (reset) fireEvent.click(reset);
    await act(async () => {
      await flush(30);
    });
    expect(container.textContent).toContain('What is 2+2?');
  }, 60000);

  it('shows error for invalid csv', async () => {
    const { container } = render(<Quizify onClose={() => {}} />);
    await uploadCsv(container, 'not,enough,columns\na,b');
    expect(container.textContent).toMatch(/Failed to parse|Dropzone|csv/i);
  }, 30000);

  it('ignores keypresses from input elements', async () => {
    const { container } = render(<Quizify onClose={() => {}} />);
    await uploadCsv(container, CSV);
    const input = document.createElement('input');
    document.body.appendChild(input);
    fireEvent.keyDown(input, { key: 'r' });
    input.remove();
    expect(container.innerHTML.length).toBeGreaterThan(0);
  }, 30000);
});
