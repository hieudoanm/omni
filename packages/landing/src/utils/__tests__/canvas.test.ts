import { describe, expect, it } from 'vitest';
import { fixGradients, preloadBackgroundImages, restoreGradients } from '../canvas';

describe('fixGradients / restoreGradients', () => {
  it('strips and restores gradient classes', () => {
    const root = document.createElement('div');
    const el = document.createElement('span');
    el.className =
      'bg-clip-text text-transparent bg-gradient-to-r from-red-500 to-blue-500 font-bold';
    root.appendChild(el);
    const els = fixGradients(root);
    expect(els.length).toBe(1);
    expect(el.className).not.toContain('bg-clip-text');
    expect(el.className).not.toContain('bg-gradient-to-r');
    expect(el.className).toContain('text-white');
    restoreGradients(els);
    expect(el.className).toContain('bg-clip-text');
    expect(el.className).toContain('bg-gradient-to-r');
  });

  it('handles elements without stored classes', () => {
    const root = document.createElement('div');
    const el = document.createElement('span');
    el.className = 'bg-clip-text text-transparent';
    root.appendChild(el);
    const els = fixGradients(root);
    // second pass on already-fixed element restores nothing harmful
    restoreGradients(els);
    restoreGradients(els);
    expect(el.className).toContain('bg-clip-text');
  });

  it('ignores non-matching elements', () => {
    const root = document.createElement('div');
    root.innerHTML = '<p class="font-bold">plain</p>';
    const els = fixGradients(root);
    expect(els.length).toBe(0);
  });
});

describe('preloadBackgroundImages', () => {
  it('resolves even with no background images', async () => {
    const root = document.createElement('div');
    await expect(preloadBackgroundImages(root)).resolves.toBeUndefined();
  });
});
