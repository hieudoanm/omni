export interface SpecBox {
  label: string;
  value: string;
  wide?: boolean;
}

export interface SpecGroup {
  title: string;
  boxes: SpecBox[];
}

export const fmtBytes = (bytes: number | null | undefined): string => {
  if (bytes == null) return '—';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let i = 0;
  let v = bytes;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return v.toFixed(v >= 10 || i === 0 ? 0 : 1) + ' ' + units[i];
};

export const detectBrowser = (ua: string): { name: string; version: string } => {
  let m: RegExpMatchArray | null;
  if ((m = ua.match(/Edg\/(\d+)/))) return { name: 'Edge', version: m[1] };
  if ((m = ua.match(/OPR\/(\d+)/))) return { name: 'Opera', version: m[1] };
  if ((m = ua.match(/Firefox\/(\d+)/))) return { name: 'Firefox', version: m[1] };
  if ((m = ua.match(/Chrome\/(\d+)/))) return { name: 'Chrome', version: m[1] };
  if ((m = ua.match(/Version\/(\d+).*Safari/))) return { name: 'Safari', version: m[1] };
  return { name: 'Unknown', version: '—' };
};

export const detectOS = (ua: string): string => {
  if (/Windows NT/.test(ua)) return 'Windows';
  if (/Mac OS X/.test(ua)) return 'macOS';
  if (/Android/.test(ua)) return 'Android';
  if (/iPhone|iPad|iPod/.test(ua)) return 'iOS';
  if (/Linux/.test(ua)) return 'Linux';
  return 'Unknown';
};

export const webglInfo = (): { vendor: string; renderer: string; version: string } => {
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl') ||
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);
    if (!gl) return { vendor: '—', renderer: '—', version: '—' };
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = dbg
      ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)
      : gl.getParameter(gl.RENDERER);
    const vendor = dbg ? gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR);
    const version = (gl.getParameter(gl.VERSION) as string) || '';
    return {
      vendor: (vendor as string) || '—',
      renderer: (renderer as string) || '—',
      version: version.split(' ')[0],
    };
  } catch {
    return { vendor: '—', renderer: '—', version: '—' };
  }
};

interface NetworkInformation {
  effectiveType?: string;
  downlink?: number;
  rtt?: number;
  saveData?: boolean;
}

interface BatteryManager extends EventTarget {
  level: number;
  charging: boolean;
  chargingTime: number;
  dischargingTime: number;
}

interface StorageEstimate {
  quota?: number;
  usage?: number;
}

interface NavigatorUAData {
  platform?: string;
  getHighEntropyValues?: (hints: string[]) => Promise<Record<string, string>>;
}

const nav = () =>
  navigator as Navigator & {
    connection?: NetworkInformation;
    deviceMemory?: number;
    getBattery?: () => Promise<BatteryManager>;
    storage?: { estimate: () => Promise<StorageEstimate> };
    userAgentData?: NavigatorUAData;
  };

export const syncGroups = (): SpecGroup[] => {
  const ua = navigator.userAgent;
  const browser = detectBrowser(ua);
  const gl = webglInfo();
  const conn = nav().connection || {};
  const coarse = window.matchMedia('(pointer: coarse)').matches;

  const box = (label: string, value: string | number, wide?: boolean): SpecBox => ({
    label,
    value: String(value),
    wide,
  });
  const group = (title: string, boxes: SpecBox[]): SpecGroup => ({ title, boxes });

  return [
    group('Device', [
      box('Device Type', coarse ? 'Mobile / Tablet' : 'Desktop'),
      box('Operating System', detectOS(ua)),
      box('Browser', browser.name),
      box('Browser Version', browser.version),
      box('Engine', /AppleWebKit/.test(ua) ? 'WebKit (Blink)' : /Gecko/.test(ua) ? 'Gecko' : '—'),
      box('User Agent', ua, true),
    ]),
    group('Display', [
      box('Screen Resolution', screen.width + ' × ' + screen.height),
      box('Viewport Size', window.innerWidth + ' × ' + window.innerHeight),
      box('Pixel Ratio', window.devicePixelRatio || 1),
      box('Color Depth', (screen.colorDepth || 0) + '-bit'),
      box('Orientation', screen.orientation ? screen.orientation.type : '—'),
      box('Touch Points', navigator.maxTouchPoints || 0),
    ]),
    group('Hardware', [
      box('CPU Cores', navigator.hardwareConcurrency || '—'),
      box('Device Memory', nav().deviceMemory ? nav().deviceMemory + ' GB' : '—'),
      box('GPU Vendor', gl.vendor),
      box('GPU Renderer', gl.renderer, true),
      box('WebGL Version', gl.version),
    ]),
    group('Network', [
      box('Online', navigator.onLine ? 'Yes' : 'No'),
      box('Connection Type', conn.effectiveType || '—'),
      box('Downlink', conn.downlink ? conn.downlink + ' Mbps' : '—'),
      box('RTT Latency', conn.rtt != null ? conn.rtt + ' ms' : '—'),
      box('Data Saver', conn.saveData ? 'On' : 'Off'),
    ]),
  ];
};

export const collectAsyncGroups = async (): Promise<SpecGroup[]> => {
  const n = nav();
  const box = (label: string, value: string | number, wide?: boolean): SpecBox => ({
    label,
    value: String(value),
    wide,
  });
  const group = (title: string, boxes: SpecBox[]): SpecGroup => ({ title, boxes });
  const jobs: Promise<SpecGroup | null>[] = [];

  if (n.getBattery) {
    jobs.push(
      n.getBattery().then((b) => {
        const rows = [
          box('Battery Level', Math.round(b.level * 100) + '%'),
          box('Charging', b.charging ? 'Yes' : 'No'),
        ];
        if (b.charging && b.chargingTime > 0) {
          rows.push(box('Time to Full', Math.round(b.chargingTime / 60) + ' min'));
        } else if (!b.charging && b.dischargingTime > 0) {
          rows.push(box('Time Remaining', Math.round(b.dischargingTime / 3600) + ' h'));
        }
        return group('Battery', rows);
      }),
    );
  }

  if (n.storage?.estimate) {
    jobs.push(
      n.storage
        .estimate()
        .then((e) =>
          group('Storage', [
            box('Storage Quota', fmtBytes(e.quota)),
            box('Storage Used', fmtBytes(e.usage)),
          ]),
        ),
    );
  }

  if (n.userAgentData?.getHighEntropyValues) {
    jobs.push(
      n.userAgentData
        .getHighEntropyValues([
          'architecture',
          'bitness',
          'model',
          'platformVersion',
          'uaFullVersion',
        ])
        .then((he) => {
          const arch = [he.architecture, he.bitness ? he.bitness + '-bit' : '']
            .filter(Boolean)
            .join(' ');
          return group('User Agent Client Hints', [
            box('Platform', n.userAgentData?.platform || '—'),
            box('Platform Version', he.platformVersion || '—'),
            box('Architecture', arch || '—'),
            box('Model', he.model || '—'),
            box('Full Version', he.uaFullVersion || '—', true),
          ]);
        }),
    );
  }

  const results = await Promise.allSettled(jobs);
  return results
    .filter((r): r is PromiseFulfilledResult<SpecGroup | null> => r.status === 'fulfilled')
    .map((r) => r.value)
    .filter((g): g is SpecGroup => g !== null);
};
