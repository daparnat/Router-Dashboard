import {
  ArrowDownRight,
  ArrowUpRight,
  Ban,
  ChevronRight,
  Globe,
  ShieldCheck,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  formatDataMB,
  formatMbps,
  TIME_RANGE_LABELS,
} from '../data/networkSeed';
import {
  AggregatedDomain,
  NavSection,
  NetworkDevice,
  TimeRange,
  TrafficPoint,
} from '../types/network';
import { DeviceIcon } from './DeviceIcon';

interface OverviewViewProps {
  devices: NetworkDevice[];
  aggregatedDomains: AggregatedDomain[];
  sharedDomainsCount: number;
  aggregateHistory: TrafficPoint[];
  topConsumer: NetworkDevice | null;
  totalDownloadMbps: number;
  totalUploadMbps: number;
  totalLiveMbps: number;
  totalPeriodDataMB: number;
  multiplier: number;
  blockedDevicesCount: number;
  timeRange: TimeRange;
  isDark: boolean;
  onSelectDevice: (deviceId: string) => void;
  onToggleDeviceBlock: (deviceId: string) => void;
  onSelectDomain: (domain: string) => void;
  onNavigate: (section: NavSection) => void;
}

export function OverviewView({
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
  blockedDevicesCount,
  timeRange,
  isDark,
  onSelectDevice,
  onToggleDeviceBlock,
  onSelectDomain,
  onNavigate,
}: OverviewViewProps) {
  const activeDevicesCount = devices.length - blockedDevicesCount;

  const rankedDevices = [...devices]
    .sort((a, b) => {
      if (timeRange === 'live') {
        return b.downloadMbps + b.uploadMbps - (a.downloadMbps + a.uploadMbps);
      }
      return (
        b.sessionDownloadedMB +
        b.sessionUploadedMB -
        (a.sessionDownloadedMB + a.sessionUploadedMB)
      );
    })
    .slice(0, 6);

  const barData = rankedDevices.map((d) => ({
    id: d.id,
    name: d.name.length > 18 ? `${d.name.slice(0, 17)}…` : d.name,
    fullName: d.name,
    value:
      timeRange === 'live'
        ? Number((d.downloadMbps + d.uploadMbps).toFixed(1))
        : Number(
            (
              ((d.sessionDownloadedMB + d.sessionUploadedMB) * multiplier) /
              1024
            ).toFixed(2)
          ),
    blocked: d.blocked,
    isTop: topConsumer?.id === d.id,
  }));

  const topConsumerLiveRate = topConsumer
    ? topConsumer.downloadMbps + topConsumer.uploadMbps
    : 0;
  const topConsumerPeriodMB = topConsumer
    ? (topConsumer.sessionDownloadedMB + topConsumer.sessionUploadedMB) *
      multiplier
    : 0;
  const topConsumerShare = topConsumer
    ? timeRange === 'live'
      ? totalLiveMbps > 0
        ? Math.round((topConsumerLiveRate / totalLiveMbps) * 100)
        : 0
      : totalPeriodDataMB > 0
        ? Math.round((topConsumerPeriodMB / totalPeriodDataMB) * 100)
        : 0
    : 0;

  const topConsumerDomains = topConsumer
    ? [...topConsumer.domains]
        .sort(
          (a, b) => b.downloadedMB + b.uploadedMB - (a.downloadedMB + a.uploadedMB)
        )
        .slice(0, 4)
    : [];

  const topSharedDomains = [...aggregatedDomains]
    .filter((d) => d.deviceIds.length >= 2)
    .slice(0, 7);

  const gridStroke = isDark ? '#1E293B' : '#E2E8F0';
  const tickFill = isDark ? '#94A3B8' : '#64748B';
  const tooltipBg = isDark ? '#0F172A' : '#FFFFFF';
  const tooltipBorder = isDark ? '#334155' : '#E2E8F0';
  const tooltipText = isDark ? '#F1F5F9' : '#0F172A';

  return (
    <div className="space-y-6">
      {/* Primary KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800 overflow-hidden">
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total throughput
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 font-mono tabular-nums">
              {formatMbps(totalLiveMbps)}
            </span>
          </div>
          <div className="mt-2 flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            <span className="inline-flex items-center gap-1">
              <ArrowDownRight className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              {formatMbps(totalDownloadMbps)}
            </span>
            <span className="inline-flex items-center gap-1">
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
              {formatMbps(totalUploadMbps)}
            </span>
          </div>
        </div>

        <div className="p-5 border-l border-slate-200 dark:border-slate-800 lg:border-l-0">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Data transferred ({TIME_RANGE_LABELS[timeRange]})
          </div>
          <div className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 font-mono tabular-nums">
            {formatDataMB(totalPeriodDataMB)}
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Combined download and upload
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Connected devices
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 font-mono tabular-nums">
              {activeDevicesCount}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              of {devices.length} total
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('blocked')}
            className="mt-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
          >
            {blockedDevicesCount > 0
              ? `${blockedDevicesCount} blocked device${blockedDevicesCount === 1 ? '' : 's'}`
              : 'No devices blocked'}
          </button>
        </div>

        <div className="p-5 border-l border-slate-200 dark:border-slate-800 lg:border-l-0">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Domains observed
          </div>
          <div className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 font-mono tabular-nums">
            {aggregatedDomains.length}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('domains')}
            className="mt-2 text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors cursor-pointer"
          >
            {sharedDomainsCount} shared across 2+ devices
          </button>
        </div>
      </section>

      {/* Highest Bandwidth Consumer Spotlight */}
      {topConsumer ? (
        <section className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-medium text-amber-700 dark:text-amber-400">
                  Highest bandwidth consumer
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {topConsumerShare}% of network traffic
                </span>
                <span aria-hidden="true">·</span>
                <span>{topConsumer.band}</span>
              </div>

              <div className="mt-2 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0">
                  <DeviceIcon type={topConsumer.type} className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {topConsumer.name}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums truncate">
                    {topConsumer.ip} · {topConsumer.mac} · {topConsumer.vendor}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                <span className="text-slate-500 dark:text-slate-500">
                  Top domains:
                </span>
                {topConsumerDomains.map((dom, idx) => (
                  <span key={dom.domain} className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onSelectDomain(dom.domain)}
                      className="font-mono text-slate-800 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 hover:underline transition-colors cursor-pointer"
                    >
                      {dom.domain}
                    </button>
                    {idx < topConsumerDomains.length - 1 && (
                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                        ·
                      </span>
                    )}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row sm:items-center gap-4 lg:items-end xl:items-center shrink-0 pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-100 dark:border-slate-800">
              <div className="sm:text-right">
                <div className="text-xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {timeRange === 'live'
                    ? formatMbps(topConsumerLiveRate)
                    : formatDataMB(topConsumerPeriodMB)}
                </div>
                <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {formatMbps(topConsumer.downloadMbps)} down ·{' '}
                  {formatMbps(topConsumer.uploadMbps)} up
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onSelectDevice(topConsumer.id)}
                  className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Inspect Domains
                </button>
                <button
                  type="button"
                  onClick={() => onToggleDeviceBlock(topConsumer.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Ban className="w-3.5 h-3.5" />
                  Block Device
                </button>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-slate-500" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                All devices are currently blocked
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No device is transmitting traffic. Unblock a device to resume monitoring.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('blocked')}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Manage Blocked
          </button>
        </section>
      )}

      {/* Charts Split */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        {/* Aggregate Throughput Timeline */}
        <div className="xl:col-span-7 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5 flex flex-col">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Router bandwidth over time
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Aggregate download and upload rate ({TIME_RANGE_LABELS[timeRange].toLowerCase()})
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-400 shrink-0">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-0.5 bg-blue-600 rounded-full" />
                Download
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-0.5 bg-slate-400 dark:bg-slate-500 rounded-full" />
                Upload
              </span>
            </div>
          </div>

          <div className="h-[260px] w-full flex-1 min-h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={aggregateHistory}
                margin={{ top: 6, right: 8, left: -12, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="downFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.01} />
                  </linearGradient>
                  <linearGradient id="upFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#64748B" stopOpacity={0.16} />
                    <stop offset="95%" stopColor="#64748B" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={gridStroke}
                />
                <XAxis
                  dataKey="time"
                  tick={{ fontSize: 11, fill: tickFill }}
                  axisLine={false}
                  tickLine={false}
                  minTickGap={28}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: tickFill }}
                  axisLine={false}
                  tickLine={false}
                  unit=" Mb"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    borderColor: tooltipBorder,
                    borderRadius: 8,
                    fontSize: 12,
                    color: tooltipText,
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
                  fill="url(#downFill)"
                  isAnimationActive={false}
                />
                <Area
                  type="monotone"
                  dataKey="uploadMbps"
                  stroke={isDark ? '#94A3B8' : '#64748B'}
                  strokeWidth={1.75}
                  fill="url(#upFill)"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bandwidth per Device Ranked Bar Chart */}
        <div className="xl:col-span-5 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5 flex flex-col">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Top devices by bandwidth
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {timeRange === 'live'
                  ? 'Current combined Mbps (click bar to inspect)'
                  : 'Total GB transferred (click bar to inspect)'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('devices')}
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              All devices
            </button>
          </div>

          <div className="h-[260px] w-full flex-1 min-h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={barData}
                layout="vertical"
                margin={{ top: 0, right: 16, left: 6, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                  stroke={gridStroke}
                />
                <XAxis
                  type="number"
                  tick={{ fontSize: 11, fill: tickFill }}
                  axisLine={false}
                  tickLine={false}
                  unit={timeRange === 'live' ? '' : ' GB'}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={126}
                  tick={{ fontSize: 11, fill: tickFill }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    borderColor: tooltipBorder,
                    borderRadius: 8,
                    fontSize: 12,
                    color: tooltipText,
                  }}
                  formatter={(value: unknown) => [
                    timeRange === 'live'
                      ? `${Number(value).toFixed(1)} Mbps`
                      : `${Number(value).toFixed(2)} GB`,
                    'Usage',
                  ]}
                  labelFormatter={(_label, payload) => {
                    const row = payload?.[0]?.payload as { fullName?: string } | undefined;
                    return row?.fullName ?? '';
                  }}
                />
                <Bar
                  dataKey="value"
                  radius={[0, 4, 4, 0]}
                  barSize={18}
                  cursor="pointer"
                  onClick={(data) => {
                    if (data?.id) onSelectDevice(String(data.id));
                  }}
                  isAnimationActive={false}
                >
                  {barData.map((entry) => (
                    <Cell
                      key={entry.id}
                      fill={
                        entry.blocked
                          ? isDark
                            ? '#334155'
                            : '#CBD5E1'
                          : entry.isTop
                            ? '#D97706'
                            : '#2563EB'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Shared Domains Accessed Across Multiple Devices */}
      <section className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-hidden">
        <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Domains shared across different devices
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Most active domains contacted by two or more devices on your network
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('domains')}
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            Explore all domains
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-2.5 px-5">Domain</th>
                <th className="py-2.5 px-4">Category</th>
                <th className="py-2.5 px-4">Devices using domain</th>
                <th className="py-2.5 px-4 text-right">Requests</th>
                <th className="py-2.5 px-5 text-right">Traffic</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
              {topSharedDomains.map((dom) => (
                <tr
                  key={dom.domain}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-3 px-5">
                    <button
                      type="button"
                      onClick={() => onSelectDomain(dom.domain)}
                      className="inline-flex items-center gap-2 font-mono text-xs sm:text-[13px] font-medium text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
                    >
                      <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className={dom.blocked ? 'line-through text-slate-400 dark:text-slate-500' : ''}>
                        {dom.domain}
                      </span>
                      {dom.blocked && (
                        <span className="text-[11px] font-sans font-medium text-red-600 dark:text-red-400">
                          Blocked
                        </span>
                      )}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {dom.category}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                      <span className="font-mono tabular-nums font-medium text-slate-700 dark:text-slate-300">
                        {dom.deviceIds.length} devices:
                      </span>
                      {dom.devices.slice(0, 3).map((dev, idx) => (
                        <span key={dev.id} className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onSelectDevice(dev.id)}
                            className="text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:underline transition-colors cursor-pointer"
                          >
                            {dev.name}
                          </button>
                          {idx < Math.min(2, dom.devices.length - 1) && (
                            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                              ·
                            </span>
                          )}
                        </span>
                      ))}
                      {dom.devices.length > 3 && (
                        <span className="text-slate-400 dark:text-slate-500">
                          +{dom.devices.length - 3} more
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {dom.totalRequests.toLocaleString()}
                  </td>
                  <td className="py-3 px-5 text-right font-mono tabular-nums text-xs font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {formatDataMB(dom.totalMB)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
