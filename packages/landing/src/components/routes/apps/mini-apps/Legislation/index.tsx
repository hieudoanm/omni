'use client';

import { FC, useMemo, useState } from 'react';
import { COUNTRIES, Chamber } from './data';
import { buildHemicycle, dotRadius, largestParty, majorityNeeded } from './utils';

export const Legislation: FC<{ onClose: () => void }> = ({ onClose }) => {
  Legislation.displayName = 'Legislation';
  const [countryIdx, setCountryIdx] = useState(0);
  const [chamberKey, setChamberKey] = useState<string | null>(null);

  const country = COUNTRIES[countryIdx];
  const chamberKeys = useMemo(() => Object.keys(country.chambers), [country]);
  const activeKey = chamberKey && country.chambers[chamberKey] ? chamberKey : chamberKeys[0];
  const chamber: Chamber = country.chambers[activeKey];

  const dots = useMemo(() => buildHemicycle(chamber.parties), [chamber]);
  const r = dotRadius(chamber.totalSeats);
  const majority = majorityNeeded(chamber);
  const largest = largestParty(chamber);

  const selectCountry = (i: number) => {
    setCountryIdx(i);
    setChamberKey(Object.keys(COUNTRIES[i].chambers)[0]);
  };

  return (
    <div className='mx-auto flex w-full max-w-2xl flex-col gap-4'>
      <div className='rounded-box border-base-300 bg-base-200 border p-4'>
        <div className='mb-3 flex flex-wrap gap-2'>
          {COUNTRIES.map((c, i) => (
            <button
              key={c.name}
              type='button'
              className={`btn btn-xs ${i === countryIdx ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => selectCountry(i)}>
              {c.flag} {c.name}
            </button>
          ))}
        </div>

        {chamberKeys.length > 1 && (
          <div className='tabs tabs-box mb-4'>
            {chamberKeys.map((key) => (
              <button
                key={key}
                type='button'
                className={`tab ${key === activeKey ? 'tab-active' : ''}`}
                onClick={() => setChamberKey(key)}>
                {key}
              </button>
            ))}
          </div>
        )}

        <div className='mb-4'>
          <svg viewBox='0 0 100 58' className='h-auto w-full' xmlns='http://www.w3.org/2000/svg'>
            <line
              x1='2'
              y1='54'
              x2='98'
              y2='54'
              stroke='currentColor'
              strokeWidth='0.3'
              opacity='0.15'
            />
            {dots.map((d, i) => (
              <circle key={i} cx={d.x} cy={d.y} r={r} fill={d.color} opacity='0.9' />
            ))}
          </svg>
        </div>

        <div className='mb-4 grid grid-cols-3 gap-2 text-center'>
          <div className='bg-base-300 rounded-lg p-2'>
            <p className='text-lg font-bold'>{chamber.totalSeats}</p>
            <p className='text-base-content/50 text-[10px] tracking-wider uppercase'>Total seats</p>
          </div>
          <div className='bg-base-300 rounded-lg p-2'>
            <p className='text-lg font-bold'>{majority}</p>
            <p className='text-base-content/50 text-[10px] tracking-wider uppercase'>
              For majority
            </p>
          </div>
          <div className='bg-base-300 rounded-lg p-2'>
            <p className='text-lg font-bold' style={{ color: largest.color }}>
              {largest.seats}
            </p>
            <p className='text-base-content/50 text-[10px] tracking-wider uppercase'>
              Largest party
            </p>
          </div>
        </div>

        <div className='flex flex-col gap-2'>
          {chamber.parties.map((p) => {
            const pct = ((p.seats / chamber.totalSeats) * 100).toFixed(1);
            return (
              <div key={p.name} className='flex items-center gap-2'>
                <span
                  className='inline-block h-3 w-3 shrink-0 rounded-full'
                  style={{ backgroundColor: p.color }}
                />
                <span className='w-32 shrink-0 truncate text-sm'>
                  {p.name}
                  {p.seats >= majority && (
                    <span className='badge badge-xs badge-primary ml-1'>Majority</span>
                  )}
                </span>
                <span className='bg-base-300 h-2 flex-1 overflow-hidden rounded-full'>
                  <span
                    className='block h-full rounded-full'
                    style={{ width: pct + '%', backgroundColor: p.color }}
                  />
                </span>
                <span className='text-base-content/60 w-20 shrink-0 text-right font-mono text-xs'>
                  {p.seats} ({pct}%)
                </span>
              </div>
            );
          })}
        </div>

        <p className='text-base-content/40 mt-4 text-xs'>
          Data approximate — last updated 2024–2025
        </p>
      </div>
      <button type='button' onClick={onClose} className='btn btn-ghost btn-sm self-start'>
        ← Back
      </button>
    </div>
  );
};
