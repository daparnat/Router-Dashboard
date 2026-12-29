import { useEffect, useMemo, useState } from 'react';
import {
  Ban,
  Check,
  CheckCircle2,
  Edit3,
  Globe,
  Search,
  X,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  formatDataMB,
  formatMbps,
  formatRelativeTime,
  formatUptime,
} from '../data/networkSeed';
import { NetworkDevice } from '../types/network';
import { DeviceIcon } from './DeviceIcon';

interface DeviceInspectorDrawerProps {
  device: NetworkDevice | null;
  blockedDomainsMap: Record<string, number>;
  multiplier: number;
  tickNow: number;
  isDark: boolean;
  onClose: () => void;
  onToggleDeviceBlock: (deviceId: string) => void;
  onToggleDomainBlock: (domain: string) => void;
  onRenameDevice: (deviceId: string, name: string) => void;
  onSelectDomain: (domain: string) => void;
}

export function DeviceInspectorDrawer({
  device,
  blockedDomainsMap,
  multiplier,
  tickNow,
  isDark,
  onClose,
  onToggleDeviceBlock,
  onToggleDomainBlock,
  onRenameDevice,
  onSelectDomain,
}: DeviceInspectorDrawerProps) {
  const [domainSearch, setDomainSearch] = useState('');
  const [isEditingName, setIsEditingName] = useState(false);
  const [draftName, setDraftName] = useState('');

  useEffect(() => {
    setDomainSearch('');
    setIsEditingName(false);
    setDraftName(device?.name ?? '');
  }, [device?.id, device?.name]);

  useEffect(() => {
    if (!device) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [device, onClose]);

  const sortedDomains = useMemo(() => {
    if (!device) return [];
    const q = domainSearch.trim().toLowerCase();
    return [...device.domains]
      .filter((d) =>
        q
          ? d.domain.toLowerCase().includes(q) ||
            d.category.toLowerCase().includes(q)
          : true
      )
      .sort(
        (a, b) =>
          b.downloadedMB + b.uploadedMB - (a.downloadedMB + a.uploadedMB)
      );
  }, [device, domainSearch]);

  if (!device) return null;

  const totalDeviceMB =
    (device.sessionDownloadedMB + device.sessionUploadedMB) * multiplier;
  const liveTotalMbps = device.downloadMbps + device.uploadMbps;

  const handleSaveName = () => {
    onRenameDevice(device.id, draftName);
    setIsEditingName(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`Inspect ${device.name}`}
    >
      <div
        className="fixed inset-0 bg-slate-950/35 backdrop-blur-[1px]"
        onClick={onClose}
      />

      <aside className="relative z-10 w-full max-w-xl bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <div
              className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                device.blocked
                  ? 'bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }`}
            >
              <DeviceIcon type={device.type} className="w-5 h-5" />
            </div>

            <div className="min-w-0 flex-1">
              {isEditingName ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveName();
                      if (e.key === 'Escape') setIsEditingName(false);
                    }}
                    autoFocus
                    className="w-full max-w-[260px] px-2.5 py-1 text-sm font-semibold rounded-md border border-blue-500 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleSaveName}
                    aria-label="Save device name"
                    className="p-1.5 rounded-md bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 min-w-0">
                  <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {device.name}
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftName(device.name);
                      setIsEditingName(true);
                    }}
                    aria-label="Rename device"
                    className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded cursor-pointer shrink-0"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                <span
                  className={`font-medium ${
                    device.blocked
                      ? 'text-red-600 dark:text-red-400'
                      : 'text-emerald-700 dark:text-emerald-400'
                  }`}
                >
                  {device.blocked ? 'Blocked' : 'Active'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{device.ip}</span>
                <span aria-hidden="true">·</span>
                <span>{device.band}</span>
                <span aria-hidden="true">·</span>
                <span>{device.vendor}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close inspector"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Primary Block / Unblock action */}
          <div className="flex items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
            <div className="grid grid-cols-3 gap-5 flex-1">
              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Live rate
                </div>
                <div className="mt-0.5 text-sm font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {formatMbps(liveTotalMbps)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Data used
                </div>
                <div className="mt-0.5 text-sm font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {formatDataMB(totalDeviceMB)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Uptime
                </div>
                <div className="mt-0.5 text-sm font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {formatUptime(device.uptimeHours)}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onToggleDeviceBlock(device.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                device.blocked
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                  : 'bg-red-600 text-white hover:bg-red-700'
              }`}
            >
              {device.blocked ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Unblock Device
                </>
              ) : (
                <>
                  <Ban className="w-3.5 h-3.5" />
                  Block Device
                </>
              )}
            </button>
          </div>

          {/* Device Details */}
          <dl className="grid grid-cols-2 sm:grid-cols-3 gap-y-3 gap-x-4 text-xs pb-5 border-b border-slate-200 dark:border-slate-800">
            <div>
              <dt className="text-slate-500 dark:text-slate-400">MAC address</dt>
              <dd className="mt-0.5 font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {device.mac}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Link speed</dt>
              <dd className="mt-0.5 font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {device.linkMbps} Mbps
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Signal / Owner</dt>
              <dd className="mt-0.5 font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {device.signalDbm !== null ? `${device.signalDbm} dBm` : 'Wired'} ·{' '}
                <span className="font-sans">{device.owner}</span>
              </dd>
            </div>
          </dl>

          {/* Mini Throughput Chart */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Live device throughput
              </h3>
              <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {formatMbps(device.downloadMbps)} down ·{' '}
                {formatMbps(device.uploadMbps)} up
              </span>
            </div>
            <div className="h-[150px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={device.history}
                  margin={{ top: 4, right: 4, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="devDownFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={isDark ? '#1E293B' : '#E2E8F0'}
                  />
                  <XAxis
                    dataKey="time"
                    tick={{ fontSize: 10, fill: isDark ? '#94A3B8' : '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                    minTickGap={30}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: isDark ? '#94A3B8' : '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                      borderColor: isDark ? '#334155' : '#E2E8F0',
                      borderRadius: 8,
                      fontSize: 11,
                      color: isDark ? '#F1F5F9' : '#0F172A',
                    }}
                    formatter={(value: unknown, name: unknown) => [
                      `${Number(value).toFixed(1)} Mbps`,
                      name === 'downloadMbps' ? 'Download' : 'Upload',
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey="downloadMbps"
                    stroke="#2563EB"
                    strokeWidth={2}
                    fill="url(#devDownFill)"
                    isAnimationActive={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="uploadMbps"
                    stroke={isDark ? '#94A3B8' : '#64748B'}
                    strokeWidth={1.5}
                    fill="transparent"
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Domains accessed by this device */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Domains accessed by {device.name} ({device.domains.length})
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Click any domain to see which other devices also connect to it.
                </p>
              </div>
              <div className="relative w-full sm:w-48">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={domainSearch}
                  onChange={(e) => setDomainSearch(e.target.value)}
                  placeholder="Filter domains…"
                  className="w-full pl-8 pr-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
                />
              </div>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800/80 border-t border-b border-slate-200 dark:border-slate-800">
              {sortedDomains.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                  No domains match “{domainSearch}”.
                </div>
              ) : (
                sortedDomains.map((dom) => {
                  const down = dom.downloadedMB * multiplier;
                  const up = dom.uploadedMB * multiplier;
                  const total = down + up;
                  const share =
                    totalDeviceMB > 0
                      ? Math.round((total / totalDeviceMB) * 100)
                      : 0;
                  const isBlocked = Boolean(blockedDomainsMap[dom.domain]);

                  return (
                    <div
                      key={dom.domain}
                      className="py-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onSelectDomain(dom.domain);
                            }}
                            className={`font-mono text-xs font-medium hover:text-blue-600 dark:hover:text-blue-400 hover:underline truncate cursor-pointer ${
                              isBlocked
                                ? 'line-through text-slate-400 dark:text-slate-500'
                                : 'text-slate-900 dark:text-slate-100'
                            }`}
                          >
                            {dom.domain}
                          </button>
                          {isBlocked && (
                            <span className="text-[10px] font-medium text-red-600 dark:text-red-400 shrink-0">
                              Blocked
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 pl-5 text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2">
                          <span>{dom.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {Math.round(dom.requests * multiplier).toLocaleString()} req
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {formatRelativeTime(dom.lastAccessedAt, tickNow)}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right font-mono tabular-nums">
                          <div className="text-xs font-medium text-slate-900 dark:text-slate-100">
                            {formatDataMB(total)}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {share}% share
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onToggleDomainBlock(dom.domain)}
                          title={isBlocked ? 'Allow domain' : 'Block domain'}
                          aria-label={
                            isBlocked
                              ? `Allow ${dom.domain}`
                              : `Block ${dom.domain}`
                          }
                          className={`p-1.5 rounded-md border transition-colors cursor-pointer ${
                            isBlocked
                              ? 'border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                              : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:text-red-600 dark:hover:text-red-400 hover:border-red-200 dark:hover:border-red-900'
                          }`}
                        >
                          {isBlocked ? (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          ) : (
                            <Ban className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
