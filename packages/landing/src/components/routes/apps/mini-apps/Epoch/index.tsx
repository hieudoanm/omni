'use client';

import { FC, useMemo, useState } from 'react';
import { DAY_MS, EpochMode, toEpoch, toUtcString } from './utils';

export const Epoch: FC<{ onClose: () => void }> = ({ onClose }) => {
  Epoch.displayName = 'Epoch';
  const [mode, setMode] = useState<EpochMode>('toDate');
  const [epoch, setEpoch] = useState('');
  const [datetime, setDatetime] = useState('');

  const result = useMemo(() => {
    if (mode === 'toDate') {
      const raw = epoch.trim();
      const ms = Number(raw);
      if (raw === '' || isNaN(ms)) return null;
      return { label: 'Human date (UTC)', value: toUtcString(ms) ?? 'Invalid timestamp' };
    }
    const ms = toEpoch(datetime);
    return ms == null ? null : { label: 'Epoch (ms)', value: String(ms) };
  }, [mode, epoch, datetime]);

  const fillEpoch = (ms: number) => {
    setEpoch(String(ms));
    if (mode !== 'toDate') setMode('toDate');
  };

  return (
    <div className='mx-auto flex w-full max-w-xl flex-col gap-4'>
      <div className='rounded-box border-base-300 bg-base-200 border p-4'>
        <div className='tabs tabs-box mb-4' role='group' aria-label='Conversion direction'>
          <button
            type='button'
            className={`tab ${mode === 'toDate' ? 'tab-active' : ''}`}
            onClick={() => setMode('toDate')}>
            Epoch → Date
          </button>
          <button
            type='button'
            className={`tab ${mode === 'toEpoch' ? 'tab-active' : ''}`}
            onClick={() => setMode('toEpoch')}>
            Date → Epoch
          </button>
        </div>

        {mode === 'toDate' ? (
          <div className='flex items-end gap-2'>
            <label className='flex flex-1 flex-col gap-1'>
              <span className='text-base-content/60 text-xs'>Unix Timestamp (ms)</span>
              <input
                type='number'
                step='any'
                placeholder='e.g. 1719705600000'
                autoComplete='off'
                className='input input-bordered input-sm w-full font-mono'
                value={epoch}
                onChange={(e) => setEpoch(e.target.value)}
              />
            </label>
            <button
              type='button'
              className='btn btn-ghost btn-sm'
              onClick={() => fillEpoch(Date.now())}>
              Now
            </button>
          </div>
        ) : (
          <label className='flex flex-col gap-1'>
            <span className='text-base-content/60 text-xs'>Date &amp; Time (local)</span>
            <input
              type='datetime-local'
              className='input input-bordered input-sm w-full'
              value={datetime}
              onChange={(e) => setDatetime(e.target.value)}
            />
          </label>
        )}

        {result && (
          <div className='bg-base-300 mt-4 rounded-lg p-3'>
            <p className='text-base-content/50 text-xs'>{result.label}</p>
            <p className='font-mono text-lg font-semibold break-all'>{result.value}</p>
          </div>
        )}

        <div className='mt-4'>
          <p className='text-base-content/50 mb-1 text-xs'>Quick references</p>
          <div className='flex flex-wrap gap-2'>
            {[
              { label: 'Now', fn: () => fillEpoch(Date.now()) },
              { label: '1 day (ms)', fn: () => fillEpoch(DAY_MS) },
              { label: 'Yesterday', fn: () => fillEpoch(Date.now() - DAY_MS) },
              { label: 'Unix epoch: 0', fn: () => fillEpoch(0) },
            ].map((q) => (
              <button key={q.label} type='button' className='btn btn-ghost btn-xs' onClick={q.fn}>
                {q.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className='text-base-content/50 text-xs'>
        Epoch → Date prints UTC (<code>YYYY-MM-DD HH:mm:ss</code>); Date → Epoch reads the picker in
        your local timezone, so round-trips are exact only within the same zone.
      </p>

      <button type='button' onClick={onClose} className='btn btn-ghost btn-sm self-start'>
        ← Back
      </button>
    </div>
  );
};
