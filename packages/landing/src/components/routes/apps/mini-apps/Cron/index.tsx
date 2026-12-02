'use client';

import { FC, useMemo, useState } from 'react';
import {
  FIELD_KEYS,
  FIELD_LABELS,
  FIELD_RANGES,
  PRESETS,
  cronToDescription,
  fieldValues,
  formatNext,
  nextTimes,
  parseCron,
} from './utils';

export const Cron: FC<{ onClose: () => void }> = ({ onClose }) => {
  Cron.displayName = 'Cron';
  const [expr, setExpr] = useState('* * * * *');
  const [editing, setEditing] = useState(false);

  const parts = useMemo(() => fieldValues(expr), [expr]);
  const valid = useMemo(() => parseCron(expr) !== null, [expr]);
  const description = useMemo(() => cronToDescription(expr), [expr]);
  const next = useMemo(() => (valid ? nextTimes(expr, 5) : []), [expr, valid]);

  const apply = (value: string) => {
    setExpr(value);
    setEditing(false);
  };

  const updateField = (i: number, value: string) => {
    const p = fieldValues(expr);
    p[i] = value;
    while (p.length < 5) p.push('*');
    setExpr(p.slice(0, 5).join(' '));
  };

  return (
    <div className='mx-auto flex w-full max-w-2xl flex-col gap-4'>
      <div className='rounded-box border-base-300 bg-base-200 border p-4'>
        <div className='mb-3 flex items-center justify-between'>
          <button
            type='button'
            className={`btn btn-sm ${editing ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setEditing(!editing)}>
            {editing ? 'Done' : 'Edit'}
          </button>
          <span className='text-base-content/50 text-xs'>
            {next.length ? 'Next: ' + formatNext(next[0]) : ''}
          </span>
        </div>

        <div className='mb-4 flex flex-wrap gap-2'>
          {PRESETS.map((p) => (
            <button
              key={p.value}
              type='button'
              className={`btn btn-xs ${expr === p.value ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => apply(p.value)}>
              {p.label}
            </button>
          ))}
        </div>

        {editing ? (
          <div className='grid grid-cols-2 gap-3 sm:grid-cols-5'>
            {FIELD_KEYS.map((key, i) => (
              <label key={key} className='flex flex-col gap-1'>
                <span className='text-base-content/60 text-xs'>{FIELD_LABELS[key]}</span>
                <input
                  type='text'
                  className={`input input-bordered input-sm w-full font-mono ${valid ? '' : 'input-error'}`}
                  value={parts[i] ?? ''}
                  placeholder='*'
                  autoComplete='off'
                  spellCheck={false}
                  onChange={(e) => updateField(i, e.target.value)}
                />
                <span className='text-base-content/40 text-[10px]'>{FIELD_RANGES[key]}</span>
              </label>
            ))}
          </div>
        ) : (
          <>
            <div className='mb-3 flex flex-wrap gap-2'>
              {FIELD_KEYS.map((key, i) => (
                <div
                  key={key}
                  className={`rounded-lg border px-3 py-2 text-center ${
                    valid ? 'border-base-300' : 'border-error'
                  }`}>
                  <div className='font-mono text-lg font-bold'>{parts[i] || '—'}</div>
                  <div className='text-base-content/50 text-[10px]'>{FIELD_LABELS[key]}</div>
                </div>
              ))}
            </div>
            <p className='text-base-content/70 mb-3 text-sm'>{description}</p>
            {next.length > 0 && (
              <div>
                <p className='text-base-content/50 mb-1 text-xs'>Upcoming executions</p>
                <div className='flex flex-col gap-1'>
                  {next.map((t) => (
                    <div key={t.getTime()} className='font-mono text-xs'>
                      {formatNext(t)}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <p className='text-base-content/50 text-xs'>
        Standard 5-field cron: minute hour day-of-month month day-of-week. Day-of-week accepts 0–7
        (both 0 and 7 are Sunday). When both day-of-month and day-of-week are restricted, either
        match fires.
      </p>
      <button type='button' onClick={onClose} className='btn btn-ghost btn-sm self-start'>
        ← Back
      </button>
    </div>
  );
};
