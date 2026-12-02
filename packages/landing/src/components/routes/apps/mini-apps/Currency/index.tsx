'use client';

import { FC, useEffect, useMemo, useState } from 'react';
import {
  FIAT,
  NAMES,
  QUICK,
  Rates,
  convert,
  fallbackRates,
  fetchLiveRates,
  fmt,
  money,
} from './utils';

export const Currency: FC<{ onClose: () => void }> = ({ onClose }) => {
  Currency.displayName = 'Currency';
  const [amount, setAmount] = useState('1000000');
  const [from, setFrom] = useState('VND');
  const [to, setTo] = useState('USD');
  const [rates, setRates] = useState<Rates | null>(fallbackRates);
  const [source, setSource] = useState('offline — fallback rates (ECB snapshot + approx VND)');

  useEffect(() => {
    let cancelled = false;
    fetchLiveRates()
      .then(({ rates: live, updated }) => {
        if (cancelled) return;
        setRates(live);
        setSource('rates: open.er-api.com · base VND · updated ' + updated);
      })
      .catch(() => {
        if (!cancelled) setSource('offline — fallback rates (ECB snapshot + approx VND)');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const codes = useMemo(
    () => FIAT.filter((c) => rates && typeof rates[c] === 'number').sort(),
    [rates],
  );

  const parsedAmount = parseFloat(amount);
  const amountValid = amount !== '' && !isNaN(parsedAmount) && parsedAmount >= 0;

  const converted = amountValid && rates ? convert(parsedAmount, from, to, rates) : null;
  const rate1 = amountValid && rates ? convert(1, from, to, rates) : null;

  const quickRows = useMemo(() => {
    if (!rates || !amountValid) return [];
    return QUICK.filter((c) => c !== from && typeof rates[c] === 'number').map((code) => ({
      code,
      value: convert(parsedAmount, from, code, rates),
    }));
  }, [from, rates, amountValid, parsedAmount]);

  const swap = () => {
    setFrom(to);
    setTo(from);
  };

  return (
    <div className='mx-auto flex w-full max-w-xl flex-col gap-4'>
      <div className='rounded-box border-base-300 bg-base-200 border p-4'>
        <label className='mb-3 flex flex-col gap-1'>
          <span className='text-base-content/60 text-xs'>Amount</span>
          <input
            type='number'
            min='0'
            step='any'
            value={amount}
            placeholder='1,000,000'
            className='input input-bordered input-sm w-full'
            onChange={(e) => setAmount(e.target.value)}
          />
        </label>

        <div className='flex items-end gap-2'>
          <label className='flex flex-1 flex-col gap-1'>
            <span className='text-base-content/60 text-xs'>From</span>
            <select
              className='select select-bordered select-sm w-full'
              value={from}
              onChange={(e) => setFrom(e.target.value)}>
              {codes.map((c) => (
                <option key={c} value={c}>
                  {c} — {NAMES[c] || c}
                </option>
              ))}
            </select>
          </label>

          <button type='button' className='btn btn-ghost btn-sm' onClick={swap}>
            ⇅ Swap
          </button>

          <label className='flex flex-1 flex-col gap-1'>
            <span className='text-base-content/60 text-xs'>To</span>
            <select
              className='select select-bordered select-sm w-full'
              value={to}
              onChange={(e) => setTo(e.target.value)}>
              {codes.map((c) => (
                <option key={c} value={c}>
                  {c} — {NAMES[c] || c}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className='bg-base-300 mt-4 rounded-lg p-4 text-center'>
          {!amountValid ? (
            <p className='text-base-content/50 text-sm'>Enter a valid amount</p>
          ) : converted == null ? (
            <p className='text-base-content/50 text-sm'>Rate unavailable</p>
          ) : (
            <>
              <p className='text-base-content/60 text-xs'>
                {fmt(parsedAmount, 0, 4)} {from} =
              </p>
              <p className='text-2xl font-bold'>
                {money(converted, to)}{' '}
                <span className='text-base-content/50 text-sm font-normal'>{to}</span>
              </p>
              <p className='text-base-content/50 mt-1 font-mono text-xs'>
                1 {from} = {rate1 != null ? fmt(rate1, 4, 6) : '—'} {to}
              </p>
            </>
          )}
        </div>
      </div>

      <section>
        <h2 className='mb-2 text-sm font-semibold'>
          {amountValid ? `${fmt(parsedAmount, 0, 4)} ${from} vs majors` : 'vs majors'}
        </h2>
        <div className='divide-base-300 rounded-box border-base-300 divide-y border'>
          {quickRows.map(({ code, value }) => (
            <button
              key={code}
              type='button'
              onClick={() => setTo(code)}
              className={`hover:bg-base-300 flex w-full items-center justify-between px-4 py-2 text-left transition-colors ${
                code === to ? 'bg-primary/10' : ''
              }`}>
              <span>
                <span className='font-mono font-semibold'>{code}</span>{' '}
                <span className='text-base-content/50 text-xs'>
                  {(NAMES[code] || '').split(' ')[0]}
                </span>
              </span>
              <span className='font-mono text-sm'>{value != null ? money(value, code) : '—'}</span>
            </button>
          ))}
        </div>
      </section>

      <p className='text-base-content/40 text-xs'>{source}</p>
      <button type='button' onClick={onClose} className='btn btn-ghost btn-sm self-start'>
        ← Back
      </button>
    </div>
  );
};
