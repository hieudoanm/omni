'use client';

import { FC, useMemo, useState } from 'react';
import { LoremUnit, UNIT_CONFIG, UNIT_ORDER, clampCount, generate, loremStats } from './utils';

const PRESET_COUNTS = [1, 3, 5];

export const LoremIpsum: FC<{ onClose: () => void }> = ({ onClose }) => {
  LoremIpsum.displayName = 'LoremIpsum';
  const [unit, setUnit] = useState<LoremUnit>('paragraphs');
  const [count, setCount] = useState(3);
  const [copied, setCopied] = useState(false);

  const cfg = UNIT_CONFIG[unit];
  const safeCount = clampCount(count, cfg);
  const output = useMemo(() => generate(safeCount, unit), [safeCount, unit]);
  const stats = useMemo(() => loremStats(output), [output]);

  const switchUnit = (next: LoremUnit) => {
    setUnit(next);
    setCount((c) => clampCount(c, UNIT_CONFIG[next]));
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(output);
    } catch {
      // clipboard unavailable — ignore
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const showPresets = unit === 'paragraphs' || unit === 'lists';

  return (
    <div className='mx-auto flex w-full max-w-2xl flex-col gap-4'>
      <div className='rounded-box border-base-300 bg-base-200 border p-4'>
        <div className='tabs tabs-box mb-4'>
          {UNIT_ORDER.map((u) => (
            <button
              key={u}
              type='button'
              role='tab'
              className={`tab ${u === unit ? 'tab-active' : ''}`}
              onClick={() => switchUnit(u)}>
              {u}
            </button>
          ))}
        </div>

        <div className='mb-3 flex items-center gap-3'>
          <div className='join'>
            <button
              type='button'
              className='btn btn-ghost join-item btn-sm'
              aria-label='Decrease'
              disabled={safeCount <= cfg.min}
              onClick={() => setCount(clampCount(safeCount - cfg.step, cfg))}>
              −
            </button>
            <input
              type='number'
              min={cfg.min}
              max={cfg.max}
              step={cfg.step}
              value={safeCount}
              className='input input-bordered input-sm join-item w-20 text-center'
              onChange={(e) => {
                const parsed = Number(e.target.value);
                if (isFinite(parsed)) setCount(clampCount(parsed, cfg));
              }}
            />
            <button
              type='button'
              className='btn btn-ghost join-item btn-sm'
              aria-label='Increase'
              disabled={safeCount >= cfg.max}
              onClick={() => setCount(clampCount(safeCount + cfg.step, cfg))}>
              +
            </button>
          </div>
          <span className='text-base-content/60 text-sm'>
            {safeCount === 1 ? cfg.singular : cfg.plural}
          </span>
          {showPresets && (
            <div className='ml-auto flex gap-1'>
              {PRESET_COUNTS.map((n) => (
                <button
                  key={n}
                  type='button'
                  className={`btn btn-ghost btn-xs ${safeCount === n ? 'btn-active' : ''}`}
                  onClick={() => setCount(n)}>
                  ×{n}
                </button>
              ))}
            </div>
          )}
        </div>

        <textarea
          readOnly
          spellCheck={false}
          className='textarea textarea-bordered h-64 w-full font-mono text-sm'
          value={output}
        />

        <div className='mt-3 flex items-center justify-between'>
          <div className='text-base-content/50 flex gap-3 text-xs'>
            <span>{stats.chars}</span>
            <span>{stats.words}</span>
            <span>{stats.bytes}</span>
          </div>
          <button type='button' className='btn btn-primary btn-sm' onClick={copy}>
            {copied ? '✓ Copied' : 'Copy'}
          </button>
        </div>
      </div>
      <button type='button' onClick={onClose} className='btn btn-ghost btn-sm self-start'>
        ← Back
      </button>
    </div>
  );
};
