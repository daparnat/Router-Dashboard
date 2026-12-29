import {
  DomainCategory,
  NetworkDevice,
  TimeRange,
  TrafficPoint,
} from '../types/network';

export const DOMAIN_CATEGORIES: Record<string, DomainCategory> = {
  'youtube.com': 'Streaming',
  'googlevideo.com': 'Streaming',
  'netflix.com': 'Streaming',
  'nflxvideo.net': 'Streaming',
  'spotify.com': 'Streaming',
  'twitch.tv': 'Streaming',
  'github.com': 'Cloud & Work',
  'slack.com': 'Cloud & Work',
  'googleapis.com': 'Cloud & Work',
  'icloud.com': 'Cloud & Work',
  'dropbox.com': 'Cloud & Work',
  'figma.com': 'Cloud & Work',
  'zoom.us': 'Cloud & Work',
  'aws.amazon.com': 'Infrastructure',
  'cloudflare.com': 'Infrastructure',
  'cloudfront.net': 'Infrastructure',
  'akamaiedge.net': 'Infrastructure',
  'instagram.com': 'Social',
  'x.com': 'Social',
  'reddit.com': 'Social',
  'whatsapp.net': 'Social',
  'playstation.net': 'Gaming',
  'sonyentertainmentnetwork.com': 'Gaming',
  'steampowered.com': 'Gaming',
  'epicgames.com': 'Gaming',
  'apple.com': 'Updates',
  'swscan.apple.com': 'Updates',
  'windowsupdate.com': 'Updates',
  'ring.com': 'Smart Home',
  'nest.com': 'Smart Home',
  'home.google.com': 'Smart Home',
  'sonos.com': 'Smart Home',
  'alexa.amazon.com': 'Smart Home',
  'backblaze.com': 'Cloud & Work',
  'synology.com': 'Infrastructure',
};

export const TIME_RANGE_MULTIPLIERS: Record<TimeRange, number> = {
  live: 1,
  '1h': 1.4,
  '24h': 9.6,
  '7d': 54.0,
};

export const TIME_RANGE_LABELS: Record<TimeRange, string> = {
  live: 'Live session',
  '1h': 'Past 1 hour',
  '24h': 'Past 24 hours',
  '7d': 'Past 7 days',
};

function makeInitialHistory(
  baseDown: number,
  baseUp: number,
  points = 24
): TrafficPoint[] {
  const now = Date.now();
  const result: TrafficPoint[] = [];
  for (let i = points - 1; i >= 0; i--) {
    const t = new Date(now - i * 5000);
    const label = t.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const wave = 0.78 + 0.42 * Math.sin(i * 0.65 + baseDown * 0.17);
    const jitter = 0.88 + ((i * 37 + Math.round(baseDown * 13)) % 25) / 100;
    const downloadMbps = Math.max(
      0.05,
      Number((baseDown * wave * jitter).toFixed(1))
    );
    const uploadMbps = Math.max(
      0.02,
      Number((baseUp * (0.85 + 0.3 * Math.cos(i * 0.5)) * jitter).toFixed(1))
    );
    result.push({ time: label, downloadMbps, uploadMbps });
  }
  return result;
}

export function createInitialDevices(): NetworkDevice[] {
  const now = Date.now();
  const rawDevices: Array<{
    id: string;
    name: string;
    vendor: string;
    type: NetworkDevice['type'];
    ip: string;
    mac: string;
    band: NetworkDevice['band'];
    linkMbps: number;
    signalDbm: number | null;
    uptimeHours: number;
    owner: string;
    baseDownloadMbps: number;
    baseUploadMbps: number;
    domains: Array<{
      domain: string;
      requests: number;
      down: number;
      up: number;
      minsAgo: number;
    }>;
  }> = [
    {
      id: 'dev-tv-living',
      name: 'Living Room QLED TV',
      vendor: 'Samsung Electronics',
      type: 'tv',
      ip: '192.168.1.42',
      mac: 'A4:7E:FA:2B:91:08',
      band: '5 GHz',
      linkMbps: 866,
      signalDbm: -49,
      uptimeHours: 142,
      owner: 'Shared',
      baseDownloadMbps: 48.6,
      baseUploadMbps: 1.4,
      domains: [
        { domain: 'nflxvideo.net', requests: 1840, down: 4120, up: 42, minsAgo: 0.2 },
        { domain: 'netflix.com', requests: 412, down: 320, up: 24, minsAgo: 0.4 },
        { domain: 'googlevideo.com', requests: 980, down: 2150, up: 31, minsAgo: 1.2 },
        { domain: 'youtube.com', requests: 290, down: 185, up: 18, minsAgo: 1.5 },
        { domain: 'cloudfront.net', requests: 165, down: 112, up: 9, minsAgo: 3 },
        { domain: 'akamaiedge.net', requests: 94, down: 64, up: 5, minsAgo: 6 },
      ],
    },
    {
      id: 'dev-mbp-studio',
      name: 'MacBook Pro — Studio',
      vendor: 'Apple Inc.',
      type: 'laptop',
      ip: '192.168.1.18',
      mac: 'F0:18:98:4C:12:D1',
      band: '6 GHz',
      linkMbps: 2400,
      signalDbm: -41,
      uptimeHours: 38,
      owner: 'Alex',
      baseDownloadMbps: 36.4,
      baseUploadMbps: 14.8,
      domains: [
        { domain: 'github.com', requests: 2120, down: 1480, up: 620, minsAgo: 0.1 },
        { domain: 'zoom.us', requests: 890, down: 1290, up: 940, minsAgo: 0.3 },
        { domain: 'figma.com', requests: 640, down: 860, up: 145, minsAgo: 0.6 },
        { domain: 'slack.com', requests: 1140, down: 420, up: 138, minsAgo: 0.2 },
        { domain: 'googleapis.com', requests: 1580, down: 510, up: 192, minsAgo: 0.4 },
        { domain: 'youtube.com', requests: 240, down: 690, up: 22, minsAgo: 2 },
        { domain: 'icloud.com', requests: 380, down: 340, up: 280, minsAgo: 1.1 },
        { domain: 'cloudflare.com', requests: 520, down: 180, up: 44, minsAgo: 0.8 },
        { domain: 'swscan.apple.com', requests: 76, down: 410, up: 12, minsAgo: 14 },
      ],
    },
    {
      id: 'dev-ps5',
      name: 'PlayStation 5',
      vendor: 'Sony Interactive',
      type: 'console',
      ip: '192.168.1.64',
      mac: 'BC:60:A7:9E:33:5C',
      band: 'Ethernet',
      linkMbps: 1000,
      signalDbm: null,
      uptimeHours: 64,
      owner: 'Shared',
      baseDownloadMbps: 29.2,
      baseUploadMbps: 4.1,
      domains: [
        { domain: 'playstation.net', requests: 1920, down: 3420, up: 280, minsAgo: 0.1 },
        { domain: 'sonyentertainmentnetwork.com', requests: 640, down: 920, up: 95, minsAgo: 0.5 },
        { domain: 'epicgames.com', requests: 410, down: 780, up: 64, minsAgo: 2.3 },
        { domain: 'twitch.tv', requests: 520, down: 640, up: 18, minsAgo: 4 },
        { domain: 'akamaiedge.net', requests: 310, down: 510, up: 22, minsAgo: 1.8 },
        { domain: 'cloudfront.net', requests: 180, down: 260, up: 11, minsAgo: 3.1 },
      ],
    },
    {
      id: 'dev-nas',
      name: 'Synology NAS DS923+',
      vendor: 'Synology Inc.',
      type: 'nas',
      ip: '192.168.1.10',
      mac: '00:11:32:7F:B4:2A',
      band: 'Ethernet',
      linkMbps: 2500,
      signalDbm: null,
      uptimeHours: 718,
      owner: 'Infrastructure',
      baseDownloadMbps: 11.4,
      baseUploadMbps: 22.8,
      domains: [
        { domain: 'backblaze.com', requests: 1460, down: 310, up: 3680, minsAgo: 0.2 },
        { domain: 'aws.amazon.com', requests: 890, down: 420, up: 1240, minsAgo: 0.7 },
        { domain: 'synology.com', requests: 320, down: 290, up: 84, minsAgo: 2.4 },
        { domain: 'cloudflare.com', requests: 410, down: 140, up: 96, minsAgo: 1.3 },
      ],
    },
    {
      id: 'dev-workstation',
      name: 'Desktop Workstation',
      vendor: 'Dell Technologies',
      type: 'desktop',
      ip: '192.168.1.25',
      mac: '34:17:EB:D2:55:19',
      band: 'Ethernet',
      linkMbps: 1000,
      signalDbm: null,
      uptimeHours: 96,
      owner: 'Maya',
      baseDownloadMbps: 18.7,
      baseUploadMbps: 6.3,
      domains: [
        { domain: 'steampowered.com', requests: 720, down: 1840, up: 110, minsAgo: 0.8 },
        { domain: 'github.com', requests: 840, down: 620, up: 310, minsAgo: 0.4 },
        { domain: 'windowsupdate.com', requests: 195, down: 920, up: 28, minsAgo: 9 },
        { domain: 'googleapis.com', requests: 690, down: 340, up: 112, minsAgo: 0.6 },
        { domain: 'slack.com', requests: 510, down: 190, up: 76, minsAgo: 1.1 },
        { domain: 'dropbox.com', requests: 340, down: 480, up: 260, minsAgo: 2.5 },
        { domain: 'spotify.com', requests: 260, down: 310, up: 14, minsAgo: 0.9 },
      ],
    },
    {
      id: 'dev-iphone',
      name: 'iPhone 16 Pro',
      vendor: 'Apple Inc.',
      type: 'phone',
      ip: '192.168.1.51',
      mac: '7C:D1:C3:88:1A:4F',
      band: '6 GHz',
      linkMbps: 1200,
      signalDbm: -53,
      uptimeHours: 29,
      owner: 'Alex',
      baseDownloadMbps: 12.1,
      baseUploadMbps: 3.4,
      domains: [
        { domain: 'instagram.com', requests: 1320, down: 790, up: 164, minsAgo: 0.2 },
        { domain: 'whatsapp.net', requests: 980, down: 240, up: 118, minsAgo: 0.3 },
        { domain: 'icloud.com', requests: 430, down: 310, up: 245, minsAgo: 0.9 },
        { domain: 'youtube.com', requests: 390, down: 640, up: 19, minsAgo: 1.6 },
        { domain: 'spotify.com', requests: 310, down: 280, up: 12, minsAgo: 0.5 },
        { domain: 'apple.com', requests: 210, down: 145, up: 31, minsAgo: 4 },
        { domain: 'x.com', requests: 480, down: 210, up: 42, minsAgo: 2.2 },
      ],
    },
    {
      id: 'dev-ipad',
      name: 'iPad Air — Kitchen',
      vendor: 'Apple Inc.',
      type: 'tablet',
      ip: '192.168.1.73',
      mac: 'D8:96:95:14:E7:62',
      band: '5 GHz',
      linkMbps: 720,
      signalDbm: -58,
      uptimeHours: 51,
      owner: 'Maya',
      baseDownloadMbps: 8.6,
      baseUploadMbps: 1.2,
      domains: [
        { domain: 'netflix.com', requests: 280, down: 620, up: 18, minsAgo: 1.1 },
        { domain: 'nflxvideo.net', requests: 410, down: 980, up: 14, minsAgo: 0.9 },
        { domain: 'reddit.com', requests: 360, down: 215, up: 28, minsAgo: 3.2 },
        { domain: 'icloud.com', requests: 180, down: 120, up: 65, minsAgo: 2.4 },
        { domain: 'apple.com', requests: 140, down: 94, up: 14, minsAgo: 7 },
      ],
    },
    {
      id: 'dev-pixel-guest',
      name: 'Guest Pixel 9',
      vendor: 'Google LLC',
      type: 'phone',
      ip: '192.168.1.112',
      mac: '94:EB:2C:45:7D:B3',
      band: '5 GHz',
      linkMbps: 866,
      signalDbm: -61,
      uptimeHours: 5,
      owner: 'Guest',
      baseDownloadMbps: 6.4,
      baseUploadMbps: 1.6,
      domains: [
        { domain: 'googlevideo.com', requests: 420, down: 580, up: 16, minsAgo: 0.4 },
        { domain: 'youtube.com', requests: 190, down: 220, up: 11, minsAgo: 0.6 },
        { domain: 'instagram.com', requests: 540, down: 340, up: 52, minsAgo: 1.2 },
        { domain: 'googleapis.com', requests: 610, down: 145, up: 42, minsAgo: 0.5 },
        { domain: 'whatsapp.net', requests: 290, down: 72, up: 34, minsAgo: 2.8 },
      ],
    },
    {
      id: 'dev-ring',
      name: 'Front Door Camera',
      vendor: 'Ring LLC',
      type: 'camera',
      ip: '192.168.1.88',
      mac: '3C:A9:F4:61:2E:9A',
      band: '2.4 GHz',
      linkMbps: 144,
      signalDbm: -64,
      uptimeHours: 492,
      owner: 'Shared',
      baseDownloadMbps: 0.8,
      baseUploadMbps: 5.2,
      domains: [
        { domain: 'ring.com', requests: 1240, down: 48, up: 860, minsAgo: 0.1 },
        { domain: 'aws.amazon.com', requests: 620, down: 32, up: 420, minsAgo: 0.3 },
        { domain: 'cloudfront.net', requests: 190, down: 18, up: 95, minsAgo: 1.4 },
      ],
    },
    {
      id: 'dev-sonos',
      name: 'Sonos Beam Soundbar',
      vendor: 'Sonos Inc.',
      type: 'speaker',
      ip: '192.168.1.94',
      mac: '48:A6:B8:03:C2:11',
      band: '5 GHz',
      linkMbps: 433,
      signalDbm: -55,
      uptimeHours: 318,
      owner: 'Shared',
      baseDownloadMbps: 2.3,
      baseUploadMbps: 0.3,
      domains: [
        { domain: 'spotify.com', requests: 640, down: 380, up: 18, minsAgo: 0.2 },
        { domain: 'sonos.com', requests: 290, down: 94, up: 22, minsAgo: 1.1 },
        { domain: 'cloudfront.net', requests: 110, down: 42, up: 6, minsAgo: 4.5 },
      ],
    },
    {
      id: 'dev-echo',
      name: 'Echo Show 10',
      vendor: 'Amazon Technologies',
      type: 'speaker',
      ip: '192.168.1.97',
      mac: '68:54:FD:B7:09:44',
      band: '2.4 GHz',
      linkMbps: 150,
      signalDbm: -59,
      uptimeHours: 245,
      owner: 'Shared',
      baseDownloadMbps: 1.5,
      baseUploadMbps: 0.5,
      domains: [
        { domain: 'alexa.amazon.com', requests: 780, down: 112, up: 48, minsAgo: 0.3 },
        { domain: 'aws.amazon.com', requests: 340, down: 68, up: 26, minsAgo: 1.2 },
        { domain: 'spotify.com', requests: 140, down: 95, up: 8, minsAgo: 6.4 },
      ],
    },
    {
      id: 'dev-nest',
      name: 'Nest Thermostat',
      vendor: 'Google LLC',
      type: 'iot',
      ip: '192.168.1.105',
      mac: '18:B4:30:C9:41:8E',
      band: '2.4 GHz',
      linkMbps: 72,
      signalDbm: -62,
      uptimeHours: 610,
      owner: 'Infrastructure',
      baseDownloadMbps: 0.3,
      baseUploadMbps: 0.2,
      domains: [
        { domain: 'nest.com', requests: 520, down: 24, up: 18, minsAgo: 0.5 },
        { domain: 'home.google.com', requests: 310, down: 16, up: 14, minsAgo: 1.3 },
        { domain: 'googleapis.com', requests: 210, down: 12, up: 9, minsAgo: 2.6 },
      ],
    },
  ];

  return rawDevices.map((d) => {
    const domains = d.domains.map((entry) => ({
      domain: entry.domain,
      category: DOMAIN_CATEGORIES[entry.domain] ?? 'Infrastructure',
      requests: entry.requests,
      downloadedMB: entry.down,
      uploadedMB: entry.up,
      lastAccessedAt: now - Math.round(entry.minsAgo * 60_000),
    }));

    const totalDown = domains.reduce((sum, x) => sum + x.downloadedMB, 0);
    const totalUp = domains.reduce((sum, x) => sum + x.uploadedMB, 0);

    return {
      id: d.id,
      name: d.name,
      defaultName: d.name,
      vendor: d.vendor,
      type: d.type,
      ip: d.ip,
      mac: d.mac,
      band: d.band,
      linkMbps: d.linkMbps,
      signalDbm: d.signalDbm,
      uptimeHours: d.uptimeHours,
      owner: d.owner,
      downloadMbps: d.baseDownloadMbps,
      uploadMbps: d.baseUploadMbps,
      baseDownloadMbps: d.baseDownloadMbps,
      baseUploadMbps: d.baseUploadMbps,
      sessionDownloadedMB: totalDown,
      sessionUploadedMB: totalUp,
      domains,
      history: makeInitialHistory(d.baseDownloadMbps, d.baseUploadMbps),
      blocked: false,
      blockedAt: null,
      lastSeenAt: now,
    };
  });
}

export function formatMbps(mbps: number): string {
  if (mbps >= 1000) {
    return `${(mbps / 1000).toFixed(2)} Gbps`;
  }
  if (mbps >= 100) {
    return `${mbps.toFixed(0)} Mbps`;
  }
  return `${mbps.toFixed(1)} Mbps`;
}

export function formatDataMB(mb: number): string {
  if (mb >= 1024 * 1024) {
    return `${(mb / (1024 * 1024)).toFixed(2)} TB`;
  }
  if (mb >= 1024) {
    return `${(mb / 1024).toFixed(2)} GB`;
  }
  if (mb >= 100) {
    return `${mb.toFixed(0)} MB`;
  }
  if (mb >= 1) {
    return `${mb.toFixed(1)} MB`;
  }
  return `${Math.round(mb * 1024)} KB`;
}

export function formatUptime(hours: number): string {
  if (hours >= 24) {
    const days = Math.floor(hours / 24);
    const rem = hours % 24;
    return `${days}d ${rem}h`;
  }
  return `${hours}h`;
}

export function formatRelativeTime(timestamp: number, now = Date.now()): string {
  const diffSec = Math.max(0, Math.floor((now - timestamp) / 1000));
  if (diffSec < 10) return 'Just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}
