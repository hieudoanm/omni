'use client';

import { FC, useEffect, useRef, useState } from 'react';
import { canCapture, fmtTime, pickMimeType } from './utils';

interface Recording {
  url: string;
  sizeKb: number;
}

export const ScreenRecorder: FC<{ onClose: () => void }> = ({ onClose }) => {
  ScreenRecorder.displayName = 'ScreenRecorder';
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState('');
  const [result, setResult] = useState<Recording | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const blobUrlRef = useRef<string | null>(null);
  const startedAtRef = useRef(0);

  useEffect(() => {
    return () => {
      if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  useEffect(() => {
    if (!recording) return;
    const timer = setInterval(() => setElapsed(Date.now() - startedAtRef.current), 500);
    return () => clearInterval(timer);
  }, [recording]);

  const handleStart = () => {
    setError('');
    if (!canCapture()) {
      setError('Screen capture is not supported in this browser.');
      return;
    }
    navigator.mediaDevices
      .getDisplayMedia({ video: { displaySurface: 'monitor' }, audio: true })
      .then((stream) => {
        streamRef.current = stream;
        chunksRef.current = [];
        const recorder = new MediaRecorder(stream, { mimeType: pickMimeType() });
        recorderRef.current = recorder;

        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) chunksRef.current.push(e.data);
        };

        recorder.onstop = () => {
          const blob = new Blob(chunksRef.current, { type: 'video/webm' });
          stream.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
          setRecording(false);
          if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
          const url = URL.createObjectURL(blob);
          blobUrlRef.current = url;
          setResult({ url, sizeKb: Math.round(blob.size / 1024) });
        };

        // If the user ends the share from the browser UI, treat as stop.
        stream.getVideoTracks()[0]?.addEventListener('ended', () => {
          if (recorderRef.current && recorderRef.current.state !== 'inactive') {
            recorderRef.current.stop();
          }
        });

        recorder.start(1000);
        startedAtRef.current = Date.now();
        setElapsed(0);
        setRecording(true);
        setResult(null);
      })
      .catch((err: unknown) => {
        const e = err as { name?: string; message?: string };
        if (e?.name === 'NotAllowedError') {
          setError('Screen share permission was denied.');
        } else {
          setError('Could not start recording: ' + (e?.message ?? String(err)));
        }
      });
  };

  const handleStop = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  };

  const handleDownload = () => {
    if (!result) return;
    const a = document.createElement('a');
    a.href = result.url;
    a.download = 'recording_' + Date.now() + '.webm';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className='mx-auto flex w-full max-w-xl flex-col gap-4'>
      <div className='rounded-box border-base-300 bg-base-200 border p-4'>
        <p className='text-base-content/60 mb-4 text-sm'>
          Choose a window, tab, or entire screen — and whether to share audio.
        </p>

        <div className='mb-4 flex items-center gap-3'>
          <span
            className={`inline-block h-3 w-3 rounded-full ${recording ? 'bg-error animate-pulse' : 'bg-base-content/30'}`}
          />
          <span className='text-sm font-medium'>{recording ? 'Recording' : 'Ready'}</span>
          {recording && <span className='font-mono text-sm tabular-nums'>{fmtTime(elapsed)}</span>}
        </div>

        <div className='flex gap-2'>
          {!recording ? (
            <button type='button' className='btn btn-primary btn-sm' onClick={handleStart}>
              ● Start Recording
            </button>
          ) : (
            <button type='button' className='btn btn-error btn-sm' onClick={handleStop}>
              ■ Stop Recording
            </button>
          )}
        </div>

        {error && <p className='text-error mt-3 text-sm'>{error}</p>}

        {result && (
          <div className='mt-4'>
            <p className='text-base-content/60 mb-2 text-xs'>
              Recording saved ({result.sizeKb} KB)
            </p>
            <video src={result.url} controls className='mb-3 w-full rounded-lg' />
            <button type='button' className='btn btn-primary btn-sm' onClick={handleDownload}>
              Download WebM
            </button>
          </div>
        )}
      </div>
      <button type='button' onClick={onClose} className='btn btn-ghost btn-sm self-start'>
        ← Back
      </button>
    </div>
  );
};
