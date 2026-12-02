'use client';

import { FC, ReactNode, useMemo, useState } from 'react';
import { ResultBox, UsStatus, deResults, num, ukResults, usResults, vnResults } from './utils';

type Country = 'vn' | 'uk' | 'us' | 'de';

const COUNTRIES: { id: Country; label: string }[] = [
  { id: 'vn', label: 'Vietnam' },
  { id: 'uk', label: 'United Kingdom' },
  { id: 'us', label: 'United States' },
  { id: 'de', label: 'Germany' },
];

const rowClass = (cls?: string): string => {
  if (cls === 'net') return 'border-primary text-primary font-bold';
  if (cls === 'total') return 'border-base-300 border-t pt-1 font-semibold';
  return '';
};

const ResultView: FC<{ boxes: ResultBox[] }> = ({ boxes }) => (
  <div className='flex flex-col gap-4'>
    {boxes.map((b) => (
      <div key={b.title} className='bg-base-300 rounded-lg p-4'>
        <h3 className='mb-2 text-sm font-semibold'>{b.title}</h3>
        <div className='flex flex-col gap-1'>
          {b.rows.map((r) => (
            <div key={r.key} className={`flex justify-between text-sm ${rowClass(r.cls)}`}>
              <span className='text-base-content/70'>{r.key}</span>
              <span className='font-mono'>{r.value}</span>
            </div>
          ))}
        </div>
        {b.table && (
          <table className='mt-2 w-full text-xs'>
            <thead>
              <tr className='text-base-content/50 text-left'>
                {b.table.head.map((h) => (
                  <th key={h} className='pb-1 font-medium'>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.table.body.map((cells, i) => (
                <tr key={i} className='border-base-300 border-t'>
                  {cells.map((c, j) => (
                    <td key={j} className='py-1 font-mono'>
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {b.note && <p className='text-base-content/40 mt-2 text-xs'>{b.note}</p>}
      </div>
    ))}
  </div>
);

export const Tax: FC<{ onClose: () => void }> = ({ onClose }) => {
  Tax.displayName = 'Tax';
  const [country, setCountry] = useState<Country>('vn');

  // Vietnam
  const [vnPeriod, setVnPeriod] = useState<'monthly' | 'annual'>('monthly');
  const [vnMode, setVnMode] = useState<'gross' | 'net'>('gross');
  const [vnIncome, setVnIncome] = useState('20000000');
  const [vnDependents, setVnDependents] = useState('0');
  const [vnInsurance, setVnInsurance] = useState(true);

  // UK
  const [ukIncome, setUkIncome] = useState('45000');

  // US
  const [usStatus, setUsStatus] = useState<UsStatus>('single');
  const [usIncome, setUsIncome] = useState('85000');

  // Germany
  const [deIncome, setDeIncome] = useState('60000');
  const [deSocial, setDeSocial] = useState(true);

  const results = useMemo<ResultBox[]>(() => {
    switch (country) {
      case 'uk':
        return ukResults(num(ukIncome));
      case 'us':
        return usResults(usStatus, num(usIncome));
      case 'de':
        return deResults(num(deIncome), deSocial);
      default:
        return vnResults({
          period: vnPeriod,
          mode: vnMode,
          income: num(vnIncome),
          dependents: num(vnDependents),
          insurance: vnInsurance,
        });
    }
  }, [
    country,
    vnPeriod,
    vnMode,
    vnIncome,
    vnDependents,
    vnInsurance,
    ukIncome,
    usStatus,
    usIncome,
    deIncome,
    deSocial,
  ]);

  const field = (label: string, input: ReactNode) => (
    <label className='flex flex-col gap-1'>
      <span className='text-base-content/60 text-xs'>{label}</span>
      {input}
    </label>
  );

  const numInput = (value: string, set: (v: string) => void) => (
    <input
      type='number'
      min='0'
      step='any'
      className='input input-bordered input-sm w-full'
      value={value}
      onChange={(e) => set(e.target.value)}
    />
  );

  return (
    <div className='mx-auto flex w-full max-w-2xl flex-col gap-4'>
      <div className='rounded-box border-base-300 bg-base-200 border p-4'>
        <div className='tabs tabs-box mb-4'>
          {COUNTRIES.map((c) => (
            <button
              key={c.id}
              type='button'
              role='tab'
              className={`tab ${country === c.id ? 'tab-active' : ''}`}
              onClick={() => setCountry(c.id)}>
              {c.label}
            </button>
          ))}
        </div>

        {country === 'vn' && (
          <div className='mb-4 grid grid-cols-2 gap-3'>
            {field(
              'Tax period',
              <select
                className='select select-bordered select-sm w-full'
                value={vnPeriod}
                onChange={(e) => setVnPeriod(e.target.value as 'monthly' | 'annual')}>
                <option value='monthly'>Monthly</option>
                <option value='annual'>Annual</option>
              </select>,
            )}
            {field(
              'Salary mode',
              <button
                type='button'
                className='btn btn-ghost btn-sm w-full'
                onClick={() => setVnMode(vnMode === 'gross' ? 'net' : 'gross')}>
                {vnMode === 'gross' ? 'Gross → Net' : 'Net → Gross'}
              </button>,
            )}
            {field(
              vnMode === 'gross' ? 'Gross income (₫)' : 'Net income (₫)',
              numInput(vnIncome, setVnIncome),
            )}
            {field('Dependents', numInput(vnDependents, setVnDependents))}
            <label className='col-span-2 flex items-center gap-2 text-sm'>
              <input
                type='checkbox'
                className='checkbox checkbox-sm'
                checked={vnInsurance}
                onChange={(e) => setVnInsurance(e.target.checked)}
              />
              <span>Social insurance (BHXH/BHYT/BHTN)</span>
            </label>
          </div>
        )}

        {country === 'uk' && (
          <div className='mb-4 grid grid-cols-2 gap-3'>
            {field('Annual gross income (£)', numInput(ukIncome, setUkIncome))}
          </div>
        )}

        {country === 'us' && (
          <div className='mb-4 grid grid-cols-2 gap-3'>
            {field(
              'Filing status',
              <select
                className='select select-bordered select-sm w-full'
                value={usStatus}
                onChange={(e) => setUsStatus(e.target.value as UsStatus)}>
                <option value='single'>Single</option>
                <option value='mfj'>Married filing jointly</option>
              </select>,
            )}
            {field('Annual gross income ($)', numInput(usIncome, setUsIncome))}
          </div>
        )}

        {country === 'de' && (
          <div className='mb-4 grid grid-cols-2 gap-3'>
            {field('Annual gross salary (€)', numInput(deIncome, setDeIncome))}
            <label className='col-span-2 flex items-center gap-2 text-sm'>
              <input
                type='checkbox'
                className='checkbox checkbox-sm'
                checked={deSocial}
                onChange={(e) => setDeSocial(e.target.checked)}
              />
              <span>Employee social insurance (~19.6%, capped)</span>
            </label>
          </div>
        )}

        <ResultView boxes={results} />
      </div>

      <p className='text-base-content/50 text-xs'>
        Figures use 2025/26 official rates and are estimates for salaried employees — they exclude
        credits, deductions, state/local taxes, surtaxes and edge cases.
      </p>
      <button type='button' onClick={onClose} className='btn btn-ghost btn-sm self-start'>
        ← Back
      </button>
    </div>
  );
};
