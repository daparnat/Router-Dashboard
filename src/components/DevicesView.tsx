import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Ban,
  CheckCircle2,
  Search,
} from 'lucide-react';
import {
  formatDataMB,
  formatMbps,
  TIME_RANGE_LABELS,
} from '../data/networkSeed';
import { NetworkDevice, TimeRange } from '../types/network';
import { DeviceIcon } from './DeviceIcon';

interface DevicesViewProps {
  devices: NetworkDevice[];
  totalLiveMbps: number;
  totalPeriodDataMB: number;
  multiplier: number;
  timeRange: TimeRange;
  topConsumerId: string | null;
  onSelectDevice: (deviceId: string) => void;
  onToggleDeviceBlock: (deviceId: string) => void;
  onSelectDomain: (domain: string) => void;
}

type StatusFilter = 'all' | 'active' | 'blocked';
type SortField = 'bandwidth' | 'total' | 'name' | 'domains';

export function DevicesView({
  devices,
  totalLiveMbps,
  totalPeriodDataMB,
  multiplier,
  timeRange,
  topConsumerId,
  onSelectDevice,
  onToggleDeviceBlock,
  onSelectDomain,
}: DevicesViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [bandFilter, setBandFilter] = useState<string>('all');
  const [sortField, setSortField] = useState<SortField>('bandwidth');
  const [sortAsc, setSortAsc] = useState(false);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(field === 'name');
    }
  };

  const filteredDevices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return devices
      .filter((d) => {
        if (statusFilter === 'active' && d.blocked) return false;
        if (statusFilter === 'blocked' && !d.blocked) return false;
        if (bandFilter !== 'all' && d.band !== bandFilter) return false;
        if (!q) return true;
        return (
          d.name.toLowerCase().includes(q) ||
          d.ip.toLowerCase().includes(q) ||
          d.mac.toLowerCase().includes(q) ||
          d.vendor.toLowerCase().includes(q) ||
          d.domains.some((dom) => dom.domain.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        let diff = 0;
        if (sortField === 'bandwidth') {
          diff = a.downloadMbps + a.uploadMbps - (b.downloadMbps + b.uploadMbps);
        } else if (sortField === 'total') {
          diff =
            a.sessionDownloadedMB +
            a.sessionUploadedMB -
            (b.sessionDownloadedMB + b.sessionUploadedMB);
        } else if (sortField === 'domains') {
          diff = a.domains.length - b.domains.length;
        } else {
          diff = a.name.localeCompare(b.name);
        }
        return sortAsc ? diff : -diff;
      });
  }, [devices, search, statusFilter, bandFilter, sortField, sortAsc]);

  const sortIndicator = (field: SortField) => {
    if (sortField !== field) return null;
    return sortAsc ? (
      <ArrowUp className="w-3 h-3 inline ml-1" />
    ) : (
      <ArrowDown className="w-3 h-3 inline ml-1" />
    );
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search device, IP, MAC, or accessed domain..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'active', label: 'Active' },
                { id: 'blocked', label: 'Blocked' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setStatusFilter(opt.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === opt.id
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <select
            value={bandFilter}
            onChange={(e) => setBandFilter(e.target.value)}
            aria-label="Filter by connection type"
            className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
          >
            <option value="all">All connections</option>
            <option value="Ethernet">Ethernet</option>
            <option value="6 GHz">6 GHz Wi-Fi</option>
            <option value="5 GHz">5 GHz Wi-Fi</option>
            <option value="2.4 GHz">2.4 GHz Wi-Fi</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-hidden">
        {filteredDevices.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
              No devices match your filters
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Try clearing your search or switching the connection and status filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setStatusFilter('all');
                setBandFilter('all');
              }}
              className="mt-4 px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-5">
                    <button
                      type="button"
                      onClick={() => handleSort('name')}
                      className="hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer whitespace-nowrap"
                    >
                      Device{sortIndicator('name')}
                    </button>
                  </th>
                  <th className="py-2.5 px-4">Status / Link</th>
                  <th className="py-2.5 px-4">
                    <button
                      type="button"
                      onClick={() => handleSort('domains')}
                      className="hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer whitespace-nowrap"
                    >
                      Top domains accessed{sortIndicator('domains')}
                    </button>
                  </th>
                  <th className="py-2.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('bandwidth')}
                      className="hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer whitespace-nowrap"
                    >
                      Live rate{sortIndicator('bandwidth')}
                    </button>
                  </th>
                  <th className="py-2.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('total')}
                      className="hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer whitespace-nowrap"
                    >
                      {TIME_RANGE_LABELS[timeRange]}{sortIndicator('total')}
                    </button>
                  </th>
                  <th className="py-2.5 px-5 text-right">Access</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                {filteredDevices.map((device) => {
                  const liveRate = device.downloadMbps + device.uploadMbps;
                  const periodMB =
                    (device.sessionDownloadedMB + device.sessionUploadedMB) *
                    multiplier;
                  const sharePct =
                    timeRange === 'live'
                      ? totalLiveMbps > 0
                        ? Math.round((liveRate / totalLiveMbps) * 100)
                        : 0
                      : totalPeriodDataMB > 0
                        ? Math.round((periodMB / totalPeriodDataMB) * 100)
                        : 0;
                  const isTop = topConsumerId === device.id && !device.blocked;
                  const topDoms = [...device.domains]
                    .sort(
                      (a, b) =>
                        b.downloadedMB +
                        b.uploadedMB -
                        (a.downloadedMB + a.uploadedMB)
                    )
                    .slice(0, 3);

                  return (
                    <tr
                      key={device.id}
                      className={`hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors ${
                        device.blocked ? 'opacity-70' : ''
                      }`}
                    >
                      <td className="py-3 px-5">
                        <button
                          type="button"
                          onClick={() => onSelectDevice(device.id)}
                          className="flex items-center gap-3 text-left group cursor-pointer"
                        >
                          <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                            <DeviceIcon type={device.type} className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                                {device.name}
                              </span>
                              {isTop && (
                                <span className="text-[11px] font-medium text-amber-700 dark:text-amber-400 whitespace-nowrap">
                                  Top user
                                </span>
                              )}
                            </div>
                            <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                              {device.ip} · {device.mac}
                            </div>
                          </div>
                        </button>
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="text-xs">
                          <div
                            className={`font-medium ${
                              device.blocked
                                ? 'text-red-600 dark:text-red-400'
                                : 'text-emerald-700 dark:text-emerald-400'
                            }`}
                          >
                            {device.blocked ? 'Blocked' : 'Active'}
                          </div>
                          <div className="text-slate-500 dark:text-slate-400 font-mono tabular-nums mt-0.5">
                            {device.band}
                            {device.signalDbm !== null
                              ? ` · ${device.signalDbm} dBm`
                              : ''}
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                          {topDoms.map((dom, idx) => (
                            <span
                              key={dom.domain}
                              className="inline-flex items-center gap-1.5"
                            >
                              <button
                                type="button"
                                onClick={() => onSelectDomain(dom.domain)}
                                className="font-mono text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:underline cursor-pointer"
                              >
                                {dom.domain}
                              </button>
                              {idx < topDoms.length - 1 && (
                                <span
                                  aria-hidden="true"
                                  className="text-slate-300 dark:text-slate-700"
                                >
                                  ·
                                </span>
                              )}
                            </span>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => onSelectDevice(device.id)}
                          className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
                        >
                          View all {device.domains.length} domains
                        </button>
                      </td>

                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="font-mono tabular-nums text-xs font-medium text-slate-900 dark:text-slate-100">
                          {formatMbps(liveRate)}
                        </div>
                        <div className="mt-1 flex items-center justify-end gap-2">
                          <div className="w-16 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                device.blocked
                                  ? 'bg-slate-300 dark:bg-slate-700'
                                  : isTop
                                    ? 'bg-amber-500'
                                    : 'bg-blue-600'
                              }`}
                              style={{ width: `${Math.min(100, sharePct)}%` }}
                            />
                          </div>
                          <span className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400 w-7 text-right">
                            {sharePct}%
                          </span>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="font-mono tabular-nums text-xs text-slate-900 dark:text-slate-100">
                          {formatDataMB(periodMB)}
                        </div>
                        <div className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                          {formatDataMB(device.sessionDownloadedMB * multiplier)} down
                        </div>
                      </td>

                      <td className="py-3 px-5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onToggleDeviceBlock(device.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            device.blocked
                              ? 'border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/50'
                              : 'border-slate-200 dark:border-slate-700 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40'
                          }`}
                        >
                          {device.blocked ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Unblock
                            </>
                          ) : (
                            <>
                              <Ban className="w-3.5 h-3.5" />
                              Block
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
