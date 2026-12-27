'use client';

import { FC, useMemo, useState } from 'react';
import { FONT_NAMES, renderFiglet } from './utils';

export const Figlet: FC<{ onClose: () => void }> = ({ onClose }) => {
  Figlet.displayName = 'Figlet';
  const [text, setText] = useState('Hello, World!');
  const [font, setFont] = useState('Standard');
  const [copied, setCopied] = useState(false);

  const output = useMemo(() => renderFiglet(text || 'Hello, World!', font), [text, font]);

  const copy = async () => {
    try {
      if (navigator.clipboard) await navigator.clipboard.writeText(output);
    } catch {
      // clipboard unavailable — ignore
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className='mx-auto flex w-full max-w-2xl flex-col gap-4'>
      <div className='rounded-box border-base-300 bg-base-200 border p-4'>
        <div className='mb-3 flex gap-2'>
          <input
            type='text'
            maxLength={20}
            placeholder='Type something…'
            autoComplete='off'
            spellCheck={false}
            className='input input-bordered input-sm flex-1 font-mono'
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <select
            className='select select-bordered select-sm'
            aria-label='Font'
            value={font}
            onChange={(e) => setFont(e.target.value)}>
            {FONT_NAMES.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>

        <div className='mb-3 flex flex-wrap gap-2'>
          {FONT_NAMES.map((f) => (
            <button
              key={f}
              type='button'
              className={`btn btn-xs ${f === font ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setFont(f)}>
              {f}
            </button>
          ))}
        </div>

        <div className='bg-base-300 overflow-x-auto rounded-lg p-4'>
          <pre className='font-mono text-xs leading-tight whitespace-pre'>{output}</pre>
        </div>

        <div className='text-base-content/50 mt-3 flex justify-between text-xs'>
          <span>{(text || '').length}/20 chars · letters, digits, punctuation supported</span>
          <span>Rendered in {font}</span>
        </div>

        <div className='mt-3 flex gap-2'>
          <button type='button' className='btn btn-primary btn-sm' onClick={copy}>
            {copied ? '✓ Copied' : 'Copy ASCII'}
          </button>
          <button type='button' className='btn btn-ghost btn-sm' onClick={() => setText('')}>
            Clear
          </button>
        </div>
      </div>
      <button type='button' onClick={onClose} className='btn btn-ghost btn-sm self-start'>
        ← Back
      </button>
    </div>
  );
};
