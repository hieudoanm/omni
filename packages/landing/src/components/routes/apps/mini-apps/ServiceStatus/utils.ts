export const REFRESH_MS = 2 * 60 * 1000;
export const FETCH_TIMEOUT_MS = 10000;

// category -> service name -> status API URL
export const SERVICES: Record<string, Record<string, string>> = {
  atlassian: {
    analytics: 'https://analytics.status.atlassian.com/api/v2/status.json',
    atlas: 'https://atlas.status.atlassian.com/api/v2/status.json',
    compass: 'https://compass.status.atlassian.com/api/v2/status.json',
    confluence: 'https://confluence.status.atlassian.com/api/v2/status.json',
    developer: 'https://developer.status.atlassian.com/api/v2/status.json',
    'jira-service-management':
      'https://jira-service-management.status.atlassian.com/api/v2/status.json',
    'jira-software': 'https://jira-software.status.atlassian.com/api/v2/status.json',
    guard: 'https://guard.status.atlassian.com/api/v2/status.json',
    opsgenie: 'https://opsgenie.status.atlassian.com/api/v2/status.json',
    partners: 'https://partners.status.atlassian.com/api/v2/status.json',
    support: 'https://support.status.atlassian.com/api/v2/status.json',
    trello: 'https://trello.status.atlassian.com/api/v2/status.json',
  },
  serverless: {
    supabase: 'https://status.supabase.com/api/v2/status.json',
    render: 'https://status.render.com/api/v2/status.json',
    flyio: 'https://status.flyio.net/api/v2/status.json',
    cloudflare: 'https://www.cloudflarestatus.com/api/v2/status.json',
    netlify: 'https://www.netlifystatus.com/api/v2/status.json',
    vercel: 'https://www.vercel-status.com/api/v2/status.json',
  },
  crypto: {
    hedera: 'https://status.hedera.com/api/v2/status.json',
    solana: 'https://status.solana.com/api/v2/status.json',
    polygon: 'https://status.polygon.technology/api/v2/status.json',
  },
  'version control': {
    bitbucket: 'https://bitbucket.status.atlassian.com/api/v2/status.json',
    github: 'https://www.githubstatus.com/api/v2/status.json',
    npm: 'https://status.npmjs.org/api/v2/status.json',
  },
};

// statuspage.io indicator -> display state
export const INDICATOR_STATE: Record<string, ServiceState> = {
  none: 'ok',
  minor: 'degraded',
  major: 'outage',
  critical: 'outage',
  maintenance: 'maintenance',
};

export type ServiceState = 'ok' | 'degraded' | 'outage' | 'maintenance' | 'pending' | 'unknown';

export interface ServiceStatus {
  state: ServiceState;
  description: string;
  url: string;
  fetchedAt: number;
}

export type StatusMap = Record<string, ServiceStatus>;

export const totalServices = (): number =>
  Object.keys(SERVICES).reduce((n, c) => n + Object.keys(SERVICES[c]).length, 0);

export const matches = (name: string, category: string, query: string): boolean => {
  if (!query) return true;
  const q = query.toLowerCase();
  return name.toLowerCase().includes(q) || category.toLowerCase().includes(q);
};

export const fetchStatus = async (
  name: string,
  url: string,
): Promise<{ name: string; status: ServiceStatus }> => {
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS) : null;
  try {
    const res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    const indicator = data?.status?.indicator ?? '';
    return {
      name,
      status: {
        state: INDICATOR_STATE[indicator] ?? 'unknown',
        description: data?.status?.description ?? '',
        url: data?.page?.url ?? url,
        fetchedAt: Date.now(),
      },
    };
  } catch {
    return {
      name,
      status: {
        state: 'unknown',
        description: 'status unavailable',
        url,
        fetchedAt: Date.now(),
      },
    };
  } finally {
    if (timer) clearTimeout(timer);
  }
};

export const refreshAll = async (current: StatusMap): Promise<StatusMap> => {
  const jobs = Object.values(SERVICES).flatMap((svcs) =>
    Object.entries(svcs).map(([name, url]) => fetchStatus(name, url)),
  );
  const results = await Promise.all(jobs);
  const next: StatusMap = { ...current };
  results.forEach(({ name, status }) => {
    next[name] = status;
  });
  return next;
};
