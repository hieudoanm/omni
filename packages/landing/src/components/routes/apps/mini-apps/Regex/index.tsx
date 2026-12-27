'use client';

import { FC, useMemo, useState } from 'react';
import { generateRegex, lines, testRegex } from './utils';

const DEFAULT_SAMPLES = 'user1@example.com\nuser2@example.com\nadmin@example.com';

export const Regex: FC<{ onClose: () => void }> = ({ onClose }) => {
  Regex.displayName = 'Regex';
  const [samples, setSamples] = useState(DEFAULT_SAMPLES);
  const [tests, setTests] = useState('');
  const [flags, setFlags] = useState('g');
  const [customPattern, setCustomPattern] = useState('');
  const [copied, setCopied] = useState<'pattern' | 'flags' | null>(null);

  const generated = useMemo(() => {
    const s = lines(samples);
    return s.length > 0 ? generateRegex(s) : null;
  }, [samples]);

  const pattern = customPattern || generated || '';
  const customHint = generated && !customPattern;

  const results = useMemo(() => {
    const testLines = lines(tests);
    if (testLines.length === 0 || !pattern) return null;
    return { lines: testLines, matches: testRegex(pattern, flags, testLines) };
  }, [tests, pattern, flags]);

  const copy = async (text: string, which: 'pattern' | 'flags') => {
    try {
      if (navigator.clipboard) await navigator.clipboard.writeText(text);
    } catch {
      // clipboard unavailable — ignore
    }
    setCopied(which);
    setTimeout(() => setCopied(null), 1200);
  };

  return (
    <div className='mx-auto flex w-full max-w-2xl flex-col gap-4'>
      <div className='rounded-box border-base-300 bg-base-200 border p-4'>
        <label className='mb-3 flex flex-col gap-1'>
          <span className='text-base-content/60 text-xs'>Sample Strings (one per line)</span>
          <textarea
            rows={5}
            spellCheck={false}
            className='textarea textarea-bordered w-full font-mono text-sm'
            placeholder={'user1@example.com\nuser2@example.com\nadmin@example.com'}
            value={samples}
            onChange={(e) => setSamples(e.target.value)}
          />
        </label>

        <label className='mb-3 flex flex-col gap-1'>
          <span className='text-base-content/60 text-xs'>Regex Pattern</span>
          <div className='flex gap-2'>
            <input
              type='text'
              spellCheck={false}
              autoComplete='off'
              placeholder='Generated or custom pattern…'
              className='input input-bordered input-sm flex-1 font-mono'
              value={pattern}
              onChange={(e) => setCustomPattern(e.target.value)}
            />
            <input
              type='text'
              spellCheck={false}
              autoComplete='off'
              value={flags}
              title='Flags'
              className='input input-bordered input-sm w-14 font-mono'
              onChange={(e) => setFlags(e.target.value)}
            />
            <button
              type='button'
              className='btn btn-ghost btn-sm'
              title='Copy flags'
              onClick={() => copy(flags, 'flags')}>
              {copied === 'flags' ? '✓' : 'F'}
            </button>
            <button
              type='button'
              className='btn btn-primary btn-sm'
              disabled={!pattern}
              onClick={() => copy(pattern, 'pattern')}>
              {copied === 'pattern' ? '✓' : 'Copy'}
            </button>
          </div>
          {customHint && (
            <span className='text-base-content/40 text-xs'>
              Custom pattern — clear the field to return to generated mode
            </span>
          )}
        </label>

        <label className='mb-3 flex flex-col gap-1'>
          <span className='text-base-content/60 text-xs'>Test Strings (one per line)</span>
          <textarea
            rows={4}
            spellCheck={false}
            className='textarea textarea-bordered w-full font-mono text-sm'
            placeholder={'user@example.com\nadmin@site.org\nnot-an-email'}
            value={tests}
            onChange={(e) => setTests(e.target.value)}
          />
        </label>

        {results && (
          <div className='flex flex-col gap-1'>
            {results.lines.map((line, i) => (
              <div
                key={i}
                className={`flex items-center gap-2 rounded px-2 py-1 font-mono text-sm ${
                  results.matches[i] ? 'bg-success/10 text-success' : 'bg-error/10 text-error'
                }`}>
                <span>{results.matches[i] ? '✓' : '✗'}</span>
                <span className='truncate'>{line}</span>
              </div>
            ))}
          </div>
        )}
        {!results && (
          <p className='text-base-content/40 text-xs'>
            Enter 2+ sample strings to generate a regex pattern
          </p>
        )}
      </div>
      <button type='button' onClick={onClose} className='btn btn-ghost btn-sm self-start'>
        ← Back
      </button>
    </div>
  );
};
