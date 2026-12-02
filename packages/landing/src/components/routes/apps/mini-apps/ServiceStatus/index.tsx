'use client';

import { FC, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  REFRESH_MS,
  SERVICES,
  ServiceState,
  StatusMap,
  matches,
  refreshAll,
  totalServices,
} from './utils';

const STATE_LABELS: [ServiceState, string][] = [
  ['ok', 'Operational'],
  ['degraded', 'Degraded'],
  ['outage', 'Outage'],
  ['maintenance', 'Maintenance'],
  ['pending', 'Checking'],
  ['unknown', 'Unknown'],
];

const dotClass = (s: ServiceState): string => {
  switch (s) {
    case 'ok':
      return 'bg-success';
    case 'degraded':
      return 'bg-warning';
    case 'outage':
      return 'bg-error';
    case 'maintenance':
      return 'bg-info';
    case 'pending':
      return 'bg-base-content/30';
    default:
      return 'bg-base-content/50';
  }
};

export const ServiceStatus: FC<{ onClose: () => void }> = ({ onClose }) => {
  ServiceStatus.displayName = 'ServiceStatus';
  const [statuses, setStatuses] = useState<StatusMap>({});
  const [query, setQuery] = useState('');
  const [updatedAt, setUpdatedAt] = useState(0);
  const refreshingRef = useRef(false);

  const refresh = useCallback(async () => {
    if (refreshingRef.current) return;
    refreshingRef.current = true;
    try {
      const next = await refreshAll(statuses);
      setStatuses(next);
      const times = Object.values(next).map((s) => s.fetchedAt);
      setUpdatedAt(times.length ? Math.max(...times) : 0);
    } finally {
      refreshingRef.current = false;
    }
  }, [statuses]);

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, REFRESH_MS);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const counts = useMemo(() => {
    const c: Record<string, number> = { pending: 0 };
    Object.values(statuses).forEach((s) => {
      c[s.state] = (c[s.state] || 0) + 1;
    });
    const pending = totalServices() - Object.keys(statuses).length;
    if (pending > 0) c.pending = pending;
    return c;
  }, [statuses]);

  const groups = useMemo(
    () =>
      Object.entries(SERVICES)
        .map(([category, svcs]) => ({
          category,
          entries: Object.keys(svcs)
            .filter((name) => matches(name, category, query))
            .map((name) => ({ name, url: svcs[name], status: statuses[name] })),
        }))
        .filter((g) => g.entries.length > 0),
    [statuses, query],
  );

  const fetched = Object.keys(statuses).length;
  const shown = groups.reduce((n, g) => n + g.entries.length, 0);

  return (
    <div className='mx-auto flex w-full max-w-2xl flex-col gap-4'>
      <div className='flex items-center gap-2'>
        <input
          type='search'
          placeholder='Search services…'
          autoComplete='off'
          className='input input-bordered input-sm flex-1'
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type='button' className='btn btn-ghost btn-sm' onClick={refresh}>
          Refresh
        </button>
        <span className='text-base-content/50 text-xs'>
          {updatedAt ? 'updated ' + new Date(updatedAt).toLocaleTimeString() : ''}
        </span>
      </div>

      <div className='flex flex-wrap gap-2'>
        {STATE_LABELS.map(([state, label]) =>
          counts[state] ? (
            <span key={state} className='badge badge-lg gap-1.5'>
              <span className={`inline-block h-2 w-2 rounded-full ${dotClass(state)}`} />
              {label}
              <span className='font-mono'>{counts[state]}</span>
            </span>
          ) : null,
        )}
      </div>

      <div className='flex flex-col gap-4'>
        {groups.map(({ category, entries }) => (
          <section key={category}>
            <h2 className='text-base-content/60 mb-1 text-xs font-semibold tracking-wider uppercase'>
              {category}
            </h2>
            <div className='divide-base-300 rounded-box border-base-300 divide-y border'>
              {entries.map(({ name, url, status }) => {
                const s = status ?? {
                  state: 'pending' as ServiceState,
                  description: '',
                  url,
                  fetchedAt: 0,
                };
                return (
                  <a
                    key={name}
                    href={s.url}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='hover:bg-base-300 flex items-center gap-3 px-4 py-2 transition-colors'>
                    <span
                      className={`inline-block h-2 w-2 shrink-0 rounded-full ${dotClass(s.state)}`}
                    />
                    <span className='text-sm font-medium'>{name.replace(/-/g, ' ')}</span>
                    {s.description && (
                      <span className='text-base-content/50 ml-auto truncate text-xs'>
                        {s.description}
                      </span>
                    )}
                  </a>
                );
              })}
            </div>
          </section>
        ))}
        {shown === 0 && <p className='text-base-content/50 text-sm'>No matching services.</p>}
      </div>

      <p className='text-base-content/40 text-xs'>
        {fetched} / {totalServices()} services · {REFRESH_MS / 60000} min refresh
      </p>
      <button type='button' onClick={onClose} className='btn btn-ghost btn-sm self-start'>
        ← Back
      </button>
    </div>
  );
};
