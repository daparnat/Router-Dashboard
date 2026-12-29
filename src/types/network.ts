export type DeviceType =
  | 'laptop'
  | 'tv'
  | 'console'
  | 'phone'
  | 'nas'
  | 'desktop'
  | 'tablet'
  | 'iot'
  | 'speaker'
  | 'camera';

export type ConnectionBand = 'Ethernet' | '6 GHz' | '5 GHz' | '2.4 GHz';

export type DomainCategory =
  | 'Streaming'
  | 'Cloud & Work'
  | 'Social'
  | 'Gaming'
  | 'Smart Home'
  | 'Updates'
  | 'Infrastructure';

export type TimeRange = 'live' | '1h' | '24h' | '7d';

export type NavSection = 'overview' | 'devices' | 'domains' | 'blocked';

export interface DeviceDomainUsage {
  domain: string;
  category: DomainCategory;
  requests: number;
  downloadedMB: number;
  uploadedMB: number;
  lastAccessedAt: number; // epoch ms
}

export interface NetworkDevice {
  id: string;
  name: string;
  defaultName: string;
  vendor: string;
  type: DeviceType;
  ip: string;
  mac: string;
  band: ConnectionBand;
  linkMbps: number;
  signalDbm: number | null; // null for Ethernet
  uptimeHours: number;
  owner: string;
  downloadMbps: number;
  uploadMbps: number;
  baseDownloadMbps: number;
  baseUploadMbps: number;
  sessionDownloadedMB: number;
  sessionUploadedMB: number;
  domains: DeviceDomainUsage[];
  history: TrafficPoint[];
  blocked: boolean;
  blockedAt: number | null;
  lastSeenAt: number;
}

export interface TrafficPoint {
  time: string;
  downloadMbps: number;
  uploadMbps: number;
}

export interface AggregatedDomain {
  domain: string;
  category: DomainCategory;
  totalDownloadedMB: number;
  totalUploadedMB: number;
  totalMB: number;
  totalRequests: number;
  deviceIds: string[];
  devices: {
    id: string;
    name: string;
    type: DeviceType;
    blocked: boolean;
    downloadedMB: number;
    uploadedMB: number;
    requests: number;
    lastAccessedAt: number;
  }[];
  lastAccessedAt: number;
  blocked: boolean;
  blockedAt: number | null;
}

export interface PersistedOverrides {
  blockedDevices: Record<string, number>; // deviceId -> blockedAt epoch ms
  blockedDomains: Record<string, number>; // domain -> blockedAt epoch ms
  customNames: Record<string, string>; // deviceId -> custom display name
}
