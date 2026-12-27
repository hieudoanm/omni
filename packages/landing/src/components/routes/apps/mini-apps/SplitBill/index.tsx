'use client';

import { FC, useMemo, useState } from 'react';
import {
  CURRENCIES,
  Person,
  Settlement,
  calculateSettlements,
  computedPersons,
  computedTotalOwes,
  equalResult,
  equalShare,
  money,
  summaryText,
  totalPaid,
} from './utils';

type Tab = 'equal' | 'settle';

const DEFAULT_PERSONS: Person[] = [
  { name: 'Alice', paid: 100, owes: 25 },
  { name: 'Bob', paid: 0, owes: 40 },
  { name: 'Carol', paid: 0, owes: 35 },
];

const num = (v: string, fallback = 0): number => {
  const p = parseFloat(v);
  return isNaN(p) ? fallback : p;
};

export const SplitBill: FC<{ onClose: () => void }> = ({ onClose }) => {
  SplitBill.displayName = 'SplitBill';
  const [tab, setTab] = useState<Tab>('equal');
  const [bill, setBill] = useState('100');
  const [people, setPeople] = useState('2');
  const [tip, setTip] = useState('10');
  const [tax, setTax] = useState('0');
  const [currency, setCurrency] = useState('VND');
  const [persons, setPersons] = useState<Person[]>(DEFAULT_PERSONS);
  const [splitEqually, setSplitEqually] = useState(true);
  const [settlements, setSettlements] = useState<Settlement[] | null>(null);
  const [copied, setCopied] = useState(false);

  const m = (v: number | null | undefined) => money(v, currency);
  const billN = num(bill);
  const peopleN = Math.max(1, num(people, 1));
  const tipN = num(tip);
  const taxN = num(tax);
  const equal = equalResult(billN, peopleN, tipN, taxN);

  const share = equalShare(persons);
  const shownPersons = useMemo(
    () => computedPersons(persons, splitEqually),
    [persons, splitEqually],
  );
  const totalOwes = useMemo(
    () => computedTotalOwes(persons, splitEqually),
    [persons, splitEqually],
  );
  const tp = totalPaid(persons);

  const updatePerson = (idx: number, patch: Partial<Person>) => {
    setPersons((prev) => prev.map((p, i) => (i === idx ? { ...p, ...patch } : p)));
    setSettlements(null);
  };

  const copy = async () => {
    const text = summaryText(
      tab,
      { bill: billN, people: peopleN, tip: tipN, tax: taxN, persons, splitEqually, settlements },
      currency,
    );
    try {
      if (navigator.clipboard) await navigator.clipboard.writeText(text);
    } catch {
      // clipboard unavailable — ignore
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const numField = (label: string, value: string, set: (v: string) => void, min?: number) => (
    <label className='flex flex-col gap-1'>
      <span className='text-base-content/60 text-xs'>{label}</span>
      <input
        type='number'
        min={min}
        step='any'
        className='input input-bordered input-sm w-full'
        value={value}
        onChange={(e) => {
          const v = e.target.value;
          set(min != null ? String(Math.max(min, num(v, min))) : v);
        }}
      />
    </label>
  );

  return (
    <div className='mx-auto flex w-full max-w-2xl flex-col gap-4'>
      <div className='rounded-box border-base-300 bg-base-200 border p-4'>
        <div className='tabs tabs-box mb-4'>
          <button
            type='button'
            role='tab'
            className={`tab ${tab === 'equal' ? 'tab-active' : ''}`}
            onClick={() => setTab('equal')}>
            Equal Split
          </button>
          <button
            type='button'
            role='tab'
            className={`tab ${tab === 'settle' ? 'tab-active' : ''}`}
            onClick={() => setTab('settle')}>
            Who Owes Who
          </button>
        </div>

        {tab === 'equal' ? (
          <>
            <div className='mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4'>
              {numField('Total Bill', bill, setBill)}
              {numField('Number of People', people, setPeople, 1)}
              {numField('Tip (%)', tip, setTip)}
              {numField('Tax (%)', tax, setTax)}
            </div>

            <div className='bg-base-300 flex flex-col gap-2 rounded-lg p-4'>
              <div className='flex justify-between text-sm'>
                <span>Tip Amount</span>
                <span className='font-mono'>{m(equal.tipAmount)}</span>
              </div>
              <div className='flex justify-between text-sm'>
                <span>Tax Amount</span>
                <span className='font-mono'>{m(equal.taxAmount)}</span>
              </div>
              <div className='divider my-0' />
              <div className='flex justify-between text-sm font-semibold'>
                <span>Total</span>
                <span className='font-mono'>{m(equal.total)}</span>
              </div>
              <div className='divider my-0' />
              <div className='flex justify-between text-base font-bold'>
                <span>Per Person</span>
                <span className='font-mono text-lg'>{m(equal.perPerson)}</span>
              </div>
            </div>
          </>
        ) : (
          <>
            <p className='text-base-content/60 mb-3 text-sm'>
              Enter what each person paid. The calculator figures out who owes whom to settle up.
            </p>
            <label className='mb-3 flex items-center gap-2 text-sm'>
              <input
                type='checkbox'
                className='checkbox checkbox-sm'
                checked={splitEqually}
                onChange={(e) => {
                  setSplitEqually(e.target.checked);
                  setSettlements(null);
                }}
              />
              <span>
                Split equally — auto-fill owes as <b>{m(share)}</b> each
              </span>
            </label>

            <div className='mb-3 flex flex-col gap-2'>
              {shownPersons.map((p, idx) => (
                <div key={idx} className='flex items-center gap-2'>
                  <input
                    type='text'
                    placeholder='Name'
                    className='input input-bordered input-sm flex-1'
                    value={p.name}
                    onChange={(e) => updatePerson(idx, { name: e.target.value })}
                  />
                  <input
                    type='number'
                    placeholder='Paid'
                    min='0'
                    step='0.01'
                    className='input input-bordered input-sm w-24'
                    value={p.paid || ''}
                    onChange={(e) => updatePerson(idx, { paid: num(e.target.value) })}
                  />
                  <span className='text-base-content/40'>/</span>
                  {splitEqually ? (
                    <span className='w-24 text-right font-mono text-sm'>{m(p.owes)}</span>
                  ) : (
                    <input
                      type='number'
                      placeholder='Owes'
                      min='0'
                      step='0.01'
                      className='input input-bordered input-sm w-24'
                      value={p.owes || ''}
                      onChange={(e) => updatePerson(idx, { owes: num(e.target.value) })}
                    />
                  )}
                  <button
                    type='button'
                    className='btn btn-ghost btn-xs text-error'
                    title='Remove'
                    onClick={() => {
                      setPersons((prev) => prev.filter((_, i) => i !== idx));
                      setSettlements(null);
                    }}>
                    ✕
                  </button>
                </div>
              ))}
            </div>

            <div className='mb-3 flex gap-2'>
              <button
                type='button'
                className='btn btn-ghost btn-sm'
                onClick={() => {
                  setPersons((prev) => [...prev, { name: '', paid: 0, owes: 0 }]);
                  setSettlements(null);
                }}>
                + Add Person
              </button>
              <button
                type='button'
                className='btn btn-primary btn-sm'
                disabled={persons.length < 2}
                onClick={() => setSettlements(calculateSettlements(shownPersons))}>
                Settle Up
              </button>
            </div>

            {(tp > 0 || totalOwes > 0) && (
              <div className='mb-3 flex gap-4 text-sm'>
                <span>
                  Total Paid: <b>{m(tp)}</b>
                </span>
                <span>
                  Total Owes: <b>{m(totalOwes)}</b>
                </span>
              </div>
            )}

            {settlements && (
              <div className='flex flex-col gap-1'>
                {settlements.length === 0 ? (
                  <p className='text-success text-sm'>All settled ✓</p>
                ) : (
                  settlements.map((s, i) => (
                    <div key={i} className='bg-base-300 flex justify-between rounded-lg px-3 py-2'>
                      <span className='text-sm'>
                        <b>{s.from}</b> pays <b>{s.to}</b>
                      </span>
                      <span className='font-mono text-sm font-semibold'>{m(s.amount)}</span>
                    </div>
                  ))
                )}
              </div>
            )}
          </>
        )}

        <div className='border-base-300 mt-4 flex items-center justify-between border-t pt-3'>
          <label className='flex items-center gap-2 text-sm'>
            <span className='text-base-content/60 text-xs'>Currency</span>
            <select
              className='select select-bordered select-sm'
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}>
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <button type='button' className='btn btn-ghost btn-sm' onClick={copy}>
            {copied ? '✓ Copied' : 'Copy summary'}
          </button>
        </div>
      </div>

      <p className='text-base-content/50 text-xs'>
        Equal Split computes tip, tax, total and the per-person share. Who Owes Who records each
        person's paid/consumed amounts and produces the minimal set of transfers to settle everyone.
      </p>
      <button type='button' onClick={onClose} className='btn btn-ghost btn-sm self-start'>
        ← Back
      </button>
    </div>
  );
};
