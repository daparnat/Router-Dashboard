import { useEffect, useMemo, useState } from 'react';
import {
  Ban,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Globe,
  Search,
} from 'lucide-react';
import {
  formatDataMB,
  formatRelativeTime,
} from '../data/networkSeed';
import { AggregatedDomain, DomainCategory } from '../types/network';
import { DeviceIcon } from './DeviceIcon';

interface DomainsViewProps {
  aggregatedDomains: AggregatedDomain[];
  tickNow: number;
  initialDomainQuery?: string | null;
  onClearInitialQuery?: () => void;
  onSelectDevice: (deviceId: string) => void;
  onToggleDomainBlock: (domain: string) => void;
}

type ShareFilter = 'all' | 'shared' | 'single' | 'blocked';

const CATEGORIES: Array<'All' | DomainCategory> = [
  'All',
  'Streaming',
  'Cloud & Work',
  'Social',
  'Gaming',
  'Smart Home',
  'Updates',
  'Infrastructure',
];

export function DomainsView({
  aggregatedDomains,
  tickNow,
  initialDomainQuery,
  onClearInitialQuery,
  onSelectDevice,
  onToggleDomainBlock,
}: DomainsViewProps) {
  const [search, setSearch] = useState(initialDomainQuery ?? '');
  const [shareFilter, setShareFilter] = useState<ShareFilter>('all');
  const [category, setCategory] = useState<'All' | DomainCategory>('All');
  const [expandedDomain, setExpandedDomain] = useState<string | null>(
    initialDomainQuery ?? null
  );

  useEffect(() => {
    if (initialDomainQuery) {
      setSearch(initialDomainQuery);
      setExpandedDomain(initialDomainQuery);
      setShareFilter('all');
      setCategory('All');
      onClearInitialQuery?.();
    }
  }, [initialDomainQuery, onClearInitialQuery]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return aggregatedDomains.filter((dom) => {
      if (shareFilter === 'shared' && dom.deviceIds.length < 2) return false;
      if (shareFilter === 'single' && dom.deviceIds.length !== 1) return false;
      if (shareFilter === 'blocked' && !dom.blocked) return false;
      if (category !== 'All' && dom.category !== category) return false;
      if (!q) return true;
      return (
        dom.domain.toLowerCase().includes(q) ||
        dom.category.toLowerCase().includes(q) ||
        dom.devices.some((d) => d.name.toLowerCase().includes(q))
      );
    });
  }, [aggregatedDomains, search, shareFilter, category]);

  const sharedCount = useMemo(
    () => aggregatedDomains.filter((d) => d.deviceIds.length >= 2).length,
    [aggregatedDomains]
  );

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
            placeholder="Search domain name, category, or device..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
            {(
              [
                { id: 'all', label: `All (${aggregatedDomains.length})` },
                { id: 'shared', label: `Shared 2+ (${sharedCount})` },
                { id: 'single', label: 'Single device' },
                { id: 'blocked', label: 'Blocked' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setShareFilter(opt.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  shareFilter === opt.id
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <select
            value={category}
            onChange={(e) =>
              setCategory(e.target.value as 'All' | DomainCategory)
            }
            aria-label="Filter by domain category"
            className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All categories' : cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Expandable Domain Usage Table */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
              No domains found
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Adjust your search term, category, or sharing filter to see domain traffic.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setShareFilter('all');
                setCategory('All');
              }}
              className="mt-4 px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {/* Header row */}
            <div className="hidden md:grid grid-cols-12 gap-4 px-5 py-2.5 text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800">
              <div className="col-span-4">Domain</div>
              <div className="col-span-3">Accessed by devices</div>
              <div className="col-span-2 text-right">Requests / Last seen</div>
              <div className="col-span-1 text-right">Traffic</div>
              <div className="col-span-2 text-right">Rule</div>
            </div>

            {filtered.map((dom) => {
              const isExpanded = expandedDomain === dom.domain;
              return (
                <div key={dom.domain}>
                  <div
                    className={`grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 px-5 py-3.5 items-center hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors ${
                      dom.blocked ? 'bg-red-50/30 dark:bg-red-950/10' : ''
                    }`}
                  >
                    <div className="md:col-span-4 min-w-0">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedDomain(isExpanded ? null : dom.domain)
                        }
                        className="flex items-center gap-2 text-left w-full group cursor-pointer"
                      >
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                        <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className={`font-mono text-[13px] font-medium truncate ${
                                dom.blocked
                                  ? 'line-through text-slate-400 dark:text-slate-500'
                                  : 'text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400'
                              }`}
                            >
                              {dom.domain}
                            </span>
                            {dom.blocked && (
                              <span className="text-[11px] font-medium text-red-600 dark:text-red-400 shrink-0">
                                Blocked
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {dom.category}
                          </div>
                        </div>
                      </button>
                    </div>

                    <div className="md:col-span-3 pl-6 md:pl-0">
                      <div className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                        {dom.deviceIds.length}{' '}
                        {dom.deviceIds.length === 1 ? 'device' : 'devices'}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {dom.devices.map((d) => d.name).join(', ')}
                      </div>
                    </div>

                    <div className="md:col-span-2 md:text-right pl-6 md:pl-0">
                      <div className="font-mono tabular-nums text-xs text-slate-800 dark:text-slate-200">
                        {dom.totalRequests.toLocaleString()} req
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {formatRelativeTime(dom.lastAccessedAt, tickNow)}
                      </div>
                    </div>

                    <div className="md:col-span-1 md:text-right pl-6 md:pl-0 font-mono tabular-nums text-xs font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {formatDataMB(dom.totalMB)}
                    </div>

                    <div className="md:col-span-2 flex md:justify-end pl-6 md:pl-0">
                      <button
                        type="button"
                        onClick={() => onToggleDomainBlock(dom.domain)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          dom.blocked
                            ? 'border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                            : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 hover:border-red-200 dark:hover:border-red-900 hover:bg-red-50/60 dark:hover:bg-red-950/30'
                        }`}
                      >
                        {dom.blocked ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Allow
                          </>
                        ) : (
                          <>
                            <Ban className="w-3.5 h-3.5" />
                            Block domain
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Per-device breakdown when expanded */}
                  {isExpanded && (
                    <div className="px-5 md:pl-14 pb-4 pt-1 bg-slate-50/60 dark:bg-slate-950/40 border-t border-slate-100 dark:border-slate-800/70">
                      <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                        Devices accessing {dom.domain}
                      </div>
                      <div className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                        {dom.devices.map((dev) => {
                          const devTotal = dev.downloadedMB + dev.uploadedMB;
                          const share =
                            dom.totalMB > 0
                              ? Math.round((devTotal / dom.totalMB) * 100)
                              : 0;
                          return (
                            <div
                              key={dev.id}
                              className="py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                            >
                              <button
                                type="button"
                                onClick={() => onSelectDevice(dev.id)}
                                className="inline-flex items-center gap-2.5 text-slate-800 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 font-medium cursor-pointer"
                              >
                                <DeviceIcon
                                  type={dev.type}
                                  className="w-3.5 h-3.5 text-slate-500"
                                />
                                <span>{dev.name}</span>
                                {dev.blocked && (
                                  <span className="text-[11px] text-red-600 dark:text-red-400">
                                    Blocked
                                  </span>
                                )}
                              </button>
                              <div className="flex items-center gap-4 font-mono tabular-nums text-slate-600 dark:text-slate-400 pl-6 sm:pl-0">
                                <span>{dev.requests.toLocaleString()} req</span>
                                <span>
                                  {formatDataMB(dev.downloadedMB)} down
                                </span>
                                <span>{formatDataMB(dev.uploadedMB)} up</span>
                                <span className="w-9 text-right text-slate-900 dark:text-slate-100 font-medium">
                                  {share}%
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
