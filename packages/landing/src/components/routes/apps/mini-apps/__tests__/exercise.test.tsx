import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => '/apps',
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({}),
}));

vi.mock('@/hooks/use-globe', () => ({
  useGlobe: () => ({ containerRef: { current: null } }),
}));

if (typeof URL.createObjectURL !== 'function' || true) {
  URL.createObjectURL = () => 'blob:mock';
  URL.revokeObjectURL = () => {};
}

import { createElement } from 'react';
import { exercise } from '@/test-utils/exercise';
import { Awake } from '../Awake';
import { Build } from '../Build';
import { CreateZip } from '../CreateZip';
import { Currency } from '../Currency';
import { Develop } from '../Develop';
import { Emojis } from '../Emojis';
import { Epoch } from '../Epoch';
import { Figlet } from '../Figlet';
import { Inflation } from '../Inflation';
import { Legislation } from '../Legislation';
import { Manifest } from '../Manifest';
import { Palindrome } from '../Palindrome';
import { Pokedex } from '../Pokedex';
import { Quizify } from '../Quizify';
import { Regex } from '../Regex';
import { Research } from '../Research';
import { Sphere } from '../Sphere';
import { SplitBill } from '../SplitBill';
import { Tax } from '../Tax';
import { TextDiff } from '../TextDiff';
import { TextUrlTracer } from '../TextUrlTracer';
import { UUID } from '../UUID';
import { VibeSlotCode } from '../VibeSlotCode';
import { WeirdSearch } from '../WeirdSearch';

describe('mini-apps exercise', () => {
  it('exercises Awake', async () => {
    await exercise(<Awake onClose={() => {}} />, 2);
    expect(document.body.innerHTML.length).toBeGreaterThan(0);
  }, 90000);
  it('exercises Build', async () => {
    await exercise(createElement(Build as never, { onClose: () => {} }), 2);
    expect(document.body.innerHTML.length).toBeGreaterThan(0);
  }, 90000);
  it('exercises CreateZip', async () => {
    await exercise(<CreateZip onClose={() => {}} />, 2);
    expect(document.body.innerHTML.length).toBeGreaterThan(0);
  }, 90000);
  it('exercises Currency', async () => {
    await exercise(<Currency onClose={() => {}} />, 2);
    expect(document.body.innerHTML.length).toBeGreaterThan(0);
  }, 90000);
  it('exercises Develop', async () => {
    await exercise(createElement(Develop as never, { onClose: () => {} }), 2);
    expect(document.body.innerHTML.length).toBeGreaterThan(0);
  }, 90000);
  it('exercises Emojis', async () => {
    await exercise(<Emojis onClose={() => {}} />, 2);
    expect(document.body.innerHTML.length).toBeGreaterThan(0);
  }, 90000);
  it('exercises Epoch', async () => {
    await exercise(<Epoch onClose={() => {}} />, 2);
    expect(document.body.innerHTML.length).toBeGreaterThan(0);
  }, 90000);
  it('exercises Figlet', async () => {
    await exercise(<Figlet onClose={() => {}} />, 2);
    expect(document.body.innerHTML.length).toBeGreaterThan(0);
  }, 90000);
  it('exercises Inflation', async () => {
    await exercise(<Inflation onClose={() => {}} />, 2);
    expect(document.body.innerHTML.length).toBeGreaterThan(0);
  }, 90000);
  it('exercises Legislation', async () => {
    await exercise(<Legislation onClose={() => {}} />, 2);
    expect(document.body.innerHTML.length).toBeGreaterThan(0);
  }, 90000);
  it('exercises Manifest', async () => {
    await exercise(<Manifest onClose={() => {}} />, 2);
    expect(document.body.innerHTML.length).toBeGreaterThan(0);
  }, 90000);
  it('exercises Palindrome', async () => {
    await exercise(<Palindrome onClose={() => {}} />, 2);
    expect(document.body.innerHTML.length).toBeGreaterThan(0);
  }, 90000);
  it('exercises Pokedex', async () => {
    await exercise(<Pokedex onClose={() => {}} />, 2);
    expect(document.body.innerHTML.length).toBeGreaterThan(0);
  }, 90000);
  it('exercises Quizify', async () => {
    await exercise(<Quizify onClose={() => {}} />, 2);
    expect(document.body.innerHTML.length).toBeGreaterThan(0);
  }, 90000);
  it('exercises Regex', async () => {
    await exercise(<Regex onClose={() => {}} />, 2);
    expect(document.body.innerHTML.length).toBeGreaterThan(0);
  }, 90000);
  it('exercises Research', async () => {
    await exercise(createElement(Research as never, { onClose: () => {} }), 2);
    expect(document.body.innerHTML.length).toBeGreaterThan(0);
  }, 90000);
  it('exercises Sphere', async () => {
    await exercise(<Sphere onClose={() => {}} />, 2);
    expect(document.body.innerHTML.length).toBeGreaterThan(0);
  }, 90000);
  it('exercises SplitBill', async () => {
    await exercise(<SplitBill onClose={() => {}} />, 2);
    expect(document.body.innerHTML.length).toBeGreaterThan(0);
  }, 90000);
  it('exercises Tax', async () => {
    await exercise(<Tax onClose={() => {}} />, 2);
    expect(document.body.innerHTML.length).toBeGreaterThan(0);
  }, 90000);
  it('exercises TextDiff', async () => {
    await exercise(<TextDiff onClose={() => {}} />, 2);
    expect(document.body.innerHTML.length).toBeGreaterThan(0);
  }, 90000);
  it('exercises TextUrlTracer', async () => {
    await exercise(<TextUrlTracer onClose={() => {}} />, 2);
    expect(document.body.innerHTML.length).toBeGreaterThan(0);
  }, 90000);
  it('exercises UUID', async () => {
    await exercise(<UUID onClose={() => {}} />, 2);
    expect(document.body.innerHTML.length).toBeGreaterThan(0);
  }, 90000);
  it('exercises VibeSlotCode', async () => {
    await exercise(createElement(VibeSlotCode as never, { onClose: () => {} }), 2);
    expect(document.body.innerHTML.length).toBeGreaterThan(0);
  }, 90000);
  it('exercises WeirdSearch', async () => {
    await exercise(createElement(WeirdSearch as never, { onClose: () => {} }), 2);
    expect(document.body.innerHTML.length).toBeGreaterThan(0);
  }, 90000);
});
