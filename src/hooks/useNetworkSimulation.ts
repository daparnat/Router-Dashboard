import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  createInitialDevices,
  TIME_RANGE_MULTIPLIERS,
} from '../data/networkSeed';
import {
  AggregatedDomain,
  NetworkDevice,
  PersistedOverrides,
  TimeRange,
  TrafficPoint,
} from '../types/network';

const STORAGE_KEY = 'meridian_router_overrides_v1';

const DEFAULT_OVERRIDES: PersistedOverrides = {
  blockedDevices: {},
  blockedDomains: {},
  customNames: {},
};

function loadOverrides(): PersistedOverrides {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_OVERRIDES;
    const parsed = JSON.parse(raw) as Partial<PersistedOverrides>;
    return {
      blockedDevices:
        parsed.blockedDevices && typeof parsed.blockedDevices === 'object'
          ? parsed.blockedDevices
          : {},
      blockedDomains:
        parsed.blockedDomains && typeof parsed.blockedDomains === 'object'
          ? parsed.blockedDomains
          : {},
      customNames:
        parsed.customNames && typeof parsed.customNames === 'object'
          ? parsed.customNames
          : {},
    };
  } catch {
    return DEFAULT_OVERRIDES;
  }
}

function saveOverrides(overrides: PersistedOverrides): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
  } catch {
    // Ignore storage quota errors
  }
}

function formatClock(date: Date): string {
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

function buildAggregateHistory(
  devices: NetworkDevice[],
  timeRange: TimeRange
): TrafficPoint[] {
  const activeDevices = devices;
  if (timeRange === 'live') {
    const len = activeDevices[0]?.history.length ?? 24;
    const points: TrafficPoint[] = [];
    for (let i = 0; i < len; i++) {
      let down = 0;
      let up = 0;
      const label = activeDevices[0]?.history[i]?.time ?? '';
      for (const dev of activeDevices) {
        down += dev.history[i]?.downloadMbps ?? 0;
        up += dev.history[i]?.uploadMbps ?? 0;
      }
      points.push({
        time: label,
        downloadMbps: Number(down.toFixed(1)),
        uploadMbps: Number(up.toFixed(1)),
      });
    }
    return points;
  }

  const currentDown = devices.reduce(
    (s, d) => s + (d.blocked ? 0 : d.downloadMbps),
    0
  );
  const currentUp = devices.reduce(
    (s, d) => s + (d.blocked ? 0 : d.uploadMbps),
    0
  );

  const count = 24;
  const now = Date.now();
  const stepMs =
    timeRange === '1h'
      ? (60 * 60_000) / count
      : timeRange === '24h'
        ? (24 * 60 * 60_000) / count
        : (7 * 24 * 60 * 60_000) / count;

  const points: TrafficPoint[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const t = new Date(now - i * stepMs);
    const label =
      timeRange === '7d'
        ? t.toLocaleDateString([], { weekday: 'short', hour: '2-digit' })
        : t.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
          });
    const cycle =
      timeRange === '1h'
        ? 0.8 + 0.35 * Math.sin(i * 0.45)
        : timeRange === '24h'
          ? 0.45 + 0.7 * Math.pow(Math.sin((i / count) * Math.PI), 1.2)
          : 0.65 + 0.45 * Math.cos(i * 0.55);
    const variance = 0.9 + ((i * 19) % 21) / 100;
    const isLast = i === 0;
    points.push({
      time: label,
      downloadMbps: Number(
        (isLast ? currentDown : Math.max(4, currentDown * cycle * variance)).toFixed(1)
      ),
      uploadMbps: Number(
        (isLast ? currentUp : Math.max(1.5, currentUp * cycle * variance)).toFixed(1)
      ),
    });
  }
  return points;
}

export interface ToastNotice {
  id: number;
  message: string;
  undoLabel?: string;
  onUndo?: () => void;
}

export function useNetworkSimulation() {
  const [overrides, setOverrides] = useState<PersistedOverrides>(() =>
    loadOverrides()
  );
  const [isLive, setIsLive] = useState(true);
  const [timeRange, setTimeRange] = useState<TimeRange>('live');
  const [tickNow, setTickNow] = useState(() => Date.now());
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [devices, setDevices] = useState<NetworkDevice[]>(() => {
    const initial = createInitialDevices();
    const saved = loadOverrides();
    return initial.map((d) => {
      const blockedAt = saved.blockedDevices[d.id] ?? null;
      const blocked = blockedAt !== null;
      const customName = saved.customNames[d.id];
      return {
        ...d,
        name: customName?.trim() || d.defaultName,
        blocked,
        blockedAt,
        downloadMbps: blocked ? 0 : d.downloadMbps,
        uploadMbps: blocked ? 0 : d.uploadMbps,
      };
    });
  });

  const overridesRef = useRef(overrides);
  overridesRef.current = overrides;

  useEffect(() => {
    saveOverrides(overrides);
  }, [overrides]);

  const showToast = useCallback(
    (message: string, undoLabel?: string, onUndo?: () => void) => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({
        id: Date.now(),
        message,
        undoLabel,
        onUndo,
      });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 4500);
    },
    []
  );

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast(null);
  }, []);

  // Periodic simulation tick every 2.2 seconds
  useEffect(() => {
    if (!isLive) return;

    const timer = window.setInterval(() => {
      const now = Date.now();
      const label = formatClock(new Date(now));
      const blockedDomains = overridesRef.current.blockedDomains;
      setTickNow(now);

      setDevices((prev) =>
        prev.map((device) => {
          if (device.blocked) {
            const nextHistory = [
              ...device.history.slice(1),
              { time: label, downloadMbps: 0, uploadMbps: 0 },
            ];
            return {
              ...device,
              downloadMbps: 0,
              uploadMbps: 0,
              history: nextHistory,
            };
          }

          // Smooth random walk around base throughput
          const driftDown = 0.72 + Math.random() * 0.62;
          const driftUp = 0.75 + Math.random() * 0.56;
          const nextDown = Number(
            Math.max(0.05, device.baseDownloadMbps * driftDown).toFixed(1)
          );
          const nextUp = Number(
            Math.max(0.02, device.baseUploadMbps * driftUp).toFixed(1)
          );

          // Convert 2.2s interval Mbps to MB transferred
          const deltaDownMB = (nextDown * 2.2) / 8;
          const deltaUpMB = (nextUp * 2.2) / 8;

          // Distribute traffic across unblocked domains for this device
          const allowedDomains = device.domains.filter(
            (dom) => !blockedDomains[dom.domain]
          );

          const activeTargetIndex =
            allowedDomains.length > 0
              ? Math.floor(Math.random() * Math.min(3, allowedDomains.length))
              : -1;
          const activeDomainName =
            activeTargetIndex >= 0
              ? allowedDomains[activeTargetIndex]?.domain
              : null;

          const updatedDomains = device.domains.map((dom) => {
            if (dom.domain !== activeDomainName) return dom;
            return {
              ...dom,
              requests: dom.requests + Math.max(1, Math.round(nextDown / 8)),
              downloadedMB: Number(
                (dom.downloadedMB + deltaDownMB).toFixed(2)
              ),
              uploadedMB: Number((dom.uploadedMB + deltaUpMB).toFixed(2)),
              lastAccessedAt: now,
            };
          });

          const effectiveDown = allowedDomains.length === 0 ? 0 : nextDown;
          const effectiveUp = allowedDomains.length === 0 ? 0 : nextUp;

          return {
            ...device,
            downloadMbps: effectiveDown,
            uploadMbps: effectiveUp,
            sessionDownloadedMB: Number(
              (device.sessionDownloadedMB + (allowedDomains.length === 0 ? 0 : deltaDownMB)).toFixed(2)
            ),
            sessionUploadedMB: Number(
              (device.sessionUploadedMB + (allowedDomains.length === 0 ? 0 : deltaUpMB)).toFixed(2)
            ),
            domains: updatedDomains,
            history: [
              ...device.history.slice(1),
              {
                time: label,
                downloadMbps: effectiveDown,
                uploadMbps: effectiveUp,
              },
            ],
            lastSeenAt: now,
          };
        })
      );
    }, 2200);

    return () => window.clearInterval(timer);
  }, [isLive]);

  const toggleDeviceBlock = useCallback(
    (deviceId: string, silent = false) => {
      const target = devices.find((d) => d.id === deviceId);
      if (!target) return;
      const willBlock = !target.blocked;
      const now = Date.now();

      setOverrides((prev) => {
        const nextBlocked = { ...prev.blockedDevices };
        if (willBlock) {
          nextBlocked[deviceId] = now;
        } else {
          delete nextBlocked[deviceId];
        }
        return { ...prev, blockedDevices: nextBlocked };
      });

      setDevices((prev) =>
        prev.map((d) => {
          if (d.id !== deviceId) return d;
          return {
            ...d,
            blocked: willBlock,
            blockedAt: willBlock ? now : null,
            downloadMbps: willBlock ? 0 : d.baseDownloadMbps,
            uploadMbps: willBlock ? 0 : d.baseUploadMbps,
          };
        })
      );

      if (!silent) {
        showToast(
          willBlock
            ? `Blocked ${target.name} from accessing the network.`
            : `Restored network access for ${target.name}.`,
          'Undo',
          () => toggleDeviceBlock(deviceId, true)
        );
      }
    },
    [devices, showToast]
  );

  const toggleDomainBlock = useCallback(
    (domain: string, silent = false) => {
      const normalized = domain.trim().toLowerCase();
      const willBlock = !overridesRef.current.blockedDomains[normalized];
      const now = Date.now();

      setOverrides((prev) => {
        const nextBlocked = { ...prev.blockedDomains };
        if (willBlock) {
          nextBlocked[normalized] = now;
        } else {
          delete nextBlocked[normalized];
        }
        return { ...prev, blockedDomains: nextBlocked };
      });

      if (!silent) {
        showToast(
          willBlock
            ? `Blocked ${normalized} across all devices.`
            : `Allowed ${normalized} across all devices.`,
          'Undo',
          () => toggleDomainBlock(normalized, true)
        );
      }
    },
    [showToast]
  );

  const renameDevice = useCallback((deviceId: string, nextName: string) => {
    const trimmed = nextName.trim();
    setOverrides((prev) => {
      const nextNames = { ...prev.customNames };
      if (!trimmed) {
        delete nextNames[deviceId];
      } else {
        nextNames[deviceId] = trimmed;
      }
      return { ...prev, customNames: nextNames };
    });

    setDevices((prev) =>
      prev.map((d) =>
        d.id === deviceId ? { ...d, name: trimmed || d.defaultName } : d
      )
    );
  }, []);

  const resetAllRules = useCallback(() => {
    setOverrides(DEFAULT_OVERRIDES);
    setDevices((prev) =>
      prev.map((d) => ({
        ...d,
        name: d.defaultName,
        blocked: false,
        blockedAt: null,
        downloadMbps: d.baseDownloadMbps,
        uploadMbps: d.baseUploadMbps,
      }))
    );
    showToast('Cleared all blocked devices, blocked domains, and custom labels.');
  }, [showToast]);

  const multiplier = TIME_RANGE_MULTIPLIERS[timeRange];

  const totalDownloadMbps = useMemo(
    () =>
      Number(
        devices.reduce((sum, d) => sum + (d.blocked ? 0 : d.downloadMbps), 0).toFixed(1)
      ),
    [devices]
  );

  const totalUploadMbps = useMemo(
    () =>
      Number(
        devices.reduce((sum, d) => sum + (d.blocked ? 0 : d.uploadMbps), 0).toFixed(1)
      ),
    [devices]
  );

  const totalLiveMbps = Number((totalDownloadMbps + totalUploadMbps).toFixed(1));

  const totalPeriodDataMB = useMemo(
    () =>
      devices.reduce(
        (sum, d) =>
          sum + (d.sessionDownloadedMB + d.sessionUploadedMB) * multiplier,
        0
      ),
    [devices, multiplier]
  );

  const topConsumer = useMemo(() => {
    const unblocked = devices.filter((d) => !d.blocked);
    if (unblocked.length === 0) return null;
    if (timeRange === 'live') {
      return [...unblocked].sort(
        (a, b) =>
          b.downloadMbps + b.uploadMbps - (a.downloadMbps + a.uploadMbps)
      )[0];
    }
    return [...unblocked].sort(
      (a, b) =>
        b.sessionDownloadedMB +
        b.sessionUploadedMB -
        (a.sessionDownloadedMB + a.sessionUploadedMB)
    )[0];
  }, [devices, timeRange]);

  const aggregatedDomains = useMemo<AggregatedDomain[]>(() => {
    const map = new Map<string, AggregatedDomain>();

    for (const dev of devices) {
      for (const dom of dev.domains) {
        const down = dom.downloadedMB * multiplier;
        const up = dom.uploadedMB * multiplier;
        const reqs = Math.round(dom.requests * multiplier);
        const existing = map.get(dom.domain);

        if (!existing) {
          const blockedAt = overrides.blockedDomains[dom.domain] ?? null;
          map.set(dom.domain, {
            domain: dom.domain,
            category: dom.category,
            totalDownloadedMB: down,
            totalUploadedMB: up,
            totalMB: down + up,
            totalRequests: reqs,
            deviceIds: [dev.id],
            devices: [
              {
                id: dev.id,
                name: dev.name,
                type: dev.type,
                blocked: dev.blocked,
                downloadedMB: down,
                uploadedMB: up,
                requests: reqs,
                lastAccessedAt: dom.lastAccessedAt,
              },
            ],
            lastAccessedAt: dom.lastAccessedAt,
            blocked: blockedAt !== null,
            blockedAt,
          });
        } else {
          existing.totalDownloadedMB += down;
          existing.totalUploadedMB += up;
          existing.totalMB += down + up;
          existing.totalRequests += reqs;
          existing.deviceIds.push(dev.id);
          existing.devices.push({
            id: dev.id,
            name: dev.name,
            type: dev.type,
            blocked: dev.blocked,
            downloadedMB: down,
            uploadedMB: up,
            requests: reqs,
            lastAccessedAt: dom.lastAccessedAt,
          });
          if (dom.lastAccessedAt > existing.lastAccessedAt) {
            existing.lastAccessedAt = dom.lastAccessedAt;
          }
        }
      }
    }

    return Array.from(map.values())
      .map((entry) => ({
        ...entry,
        devices: [...entry.devices].sort(
          (a, b) => b.downloadedMB + b.uploadedMB - (a.downloadedMB + a.uploadedMB)
        ),
      }))
      .sort((a, b) => b.totalMB - a.totalMB);
  }, [devices, multiplier, overrides.blockedDomains]);

  const aggregateHistory = useMemo(
    () => buildAggregateHistory(devices, timeRange),
    [devices, timeRange]
  );

  const blockedDevices = useMemo(
    () =>
      devices
        .filter((d) => d.blocked)
        .sort((a, b) => (b.blockedAt ?? 0) - (a.blockedAt ?? 0)),
    [devices]
  );

  const blockedDomainsList = useMemo(
    () =>
      Object.entries(overrides.blockedDomains)
        .map(([domain, blockedAt]) => ({
          domain,
          blockedAt,
          details: aggregatedDomains.find((d) => d.domain === domain) ?? null,
        }))
        .sort((a, b) => b.blockedAt - a.blockedAt),
    [overrides.blockedDomains, aggregatedDomains]
  );

  const sharedDomainsCount = useMemo(
    () => aggregatedDomains.filter((d) => d.deviceIds.length >= 2).length,
    [aggregatedDomains]
  );

  return {
    devices,
    aggregatedDomains,
    sharedDomainsCount,
    aggregateHistory,
    topConsumer,
    totalDownloadMbps,
    totalUploadMbps,
    totalLiveMbps,
    totalPeriodDataMB,
    multiplier,
    blockedDevices,
    blockedDomainsList,
    blockedDomainsMap: overrides.blockedDomains,
    isLive,
    setIsLive,
    timeRange,
    setTimeRange,
    tickNow,
    toast,
    dismissToast,
    toggleDeviceBlock,
    toggleDomainBlock,
    renameDevice,
    resetAllRules,
  };
}
