import { useState } from 'react';
import {
  Ban,
  CheckCircle2,
  Globe,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { formatRelativeTime } from '../data/networkSeed';
import { AggregatedDomain, NetworkDevice } from '../types/network';
import { DeviceIcon } from './DeviceIcon';

interface BlockedViewProps {
  devices: NetworkDevice[];
  blockedDevices: NetworkDevice[];
  blockedDomainsList: Array<{
    domain: string;
    blockedAt: number;
    details: AggregatedDomain | null;
  }>;
  tickNow: number;
  onToggleDeviceBlock: (deviceId: string) => void;
  onToggleDomainBlock: (domain: string) => void;
  onSelectDevice: (deviceId: string) => void;
  onSelectDomain: (domain: string) => void;
  onResetAllRules: () => void;
}

export function BlockedView({
  devices,
  blockedDevices,
  blockedDomainsList,
  tickNow,
  onToggleDeviceBlock,
  onToggleDomainBlock,
  onSelectDevice,
  onSelectDomain,
  onResetAllRules,
}: BlockedViewProps) {
  const [selectedToBlock, setSelectedToBlock] = useState('');
  const [domainInput, setDomainInput] = useState('');

  const unblockedDevices = devices.filter((d) => !d.blocked);

  const handleQuickBlockDevice = () => {
    if (!selectedToBlock) return;
    onToggleDeviceBlock(selectedToBlock);
    setSelectedToBlock('');
  };

  const handleQuickBlockDomain = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = domainInput
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/\/.*$/, '');
    if (!cleaned || !cleaned.includes('.')) return;
    onToggleDomainBlock(cleaned);
    setDomainInput('');
  };

  const hasAnyRules =
    blockedDevices.length > 0 || blockedDomainsList.length > 0;

  return (
    <div className="space-y-6">
      {/* Quick block controls */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Block a device
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Stop all incoming and outgoing traffic for a specific device immediately.
          </p>
          <div className="mt-4 flex items-center gap-2">
            <select
              value={selectedToBlock}
              onChange={(e) => setSelectedToBlock(e.target.value)}
              aria-label="Select device to block"
              className="flex-1 min-w-0 px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
            >
              <option value="">Choose an active device…</option>
              {unblockedDevices.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.ip})
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={!selectedToBlock}
              onClick={handleQuickBlockDevice}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-red-600 text-white hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Ban className="w-3.5 h-3.5" />
              Block
            </button>
          </div>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Block a domain globally
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Prevent every device on the network from resolving and reaching a domain.
          </p>
          <form onSubmit={handleQuickBlockDomain} className="mt-4 flex items-center gap-2">
            <input
              type="text"
              value={domainInput}
              onChange={(e) => setDomainInput(e.target.value)}
              placeholder="e.g. netflix.com or tiktok.com"
              className="flex-1 min-w-0 px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
            />
            <button
              type="submit"
              disabled={!domainInput.trim().includes('.')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Ban className="w-3.5 h-3.5" />
              Block Domain
            </button>
          </form>
        </div>
      </section>

      {/* Blocked Devices List */}
      <section className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Blocked devices ({blockedDevices.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Devices below are isolated from internet access until restored.
            </p>
          </div>
          {hasAnyRules && (
            <button
              type="button"
              onClick={onResetAllRules}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restore all
            </button>
          )}
        </div>

        {blockedDevices.length === 0 ? (
          <div className="p-8 text-center">
            <ShieldCheck className="w-6 h-6 text-slate-400 mx-auto" />
            <p className="mt-2 text-sm font-medium text-slate-900 dark:text-slate-100">
              No devices are blocked
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              All {devices.length} devices currently have normal network access.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {blockedDevices.map((dev) => (
              <div
                key={dev.id}
                className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => onSelectDevice(dev.id)}
                  className="flex items-center gap-3 text-left cursor-pointer group"
                >
                  <div className="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
                    <DeviceIcon type={dev.type} className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                      {dev.name}
                    </div>
                    <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {dev.ip} · {dev.mac} · Blocked{' '}
                      {dev.blockedAt
                        ? formatRelativeTime(dev.blockedAt, tickNow)
                        : 'recently'}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleDeviceBlock(dev.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Unblock device
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Blocked Domains List */}
      <section className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Blocked domains ({blockedDomainsList.length})
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            DNS requests matching these domains are dropped for every connected device.
          </p>
        </div>

        {blockedDomainsList.length === 0 ? (
          <div className="p-8 text-center">
            <Globe className="w-6 h-6 text-slate-400 mx-auto" />
            <p className="mt-2 text-sm font-medium text-slate-900 dark:text-slate-100">
              No domains are blocked
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Add a domain above or click Block Domain from the Domains tab.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {blockedDomainsList.map((item) => (
              <div
                key={item.domain}
                className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Globe className="w-4 h-4 text-red-500 shrink-0" />
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onSelectDomain(item.domain)}
                      className="font-mono text-sm font-medium text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 hover:underline truncate cursor-pointer"
                    >
                      {item.domain}
                    </button>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {item.details
                        ? `Affects ${item.details.deviceIds.length} device${item.details.deviceIds.length === 1 ? '' : 's'} · Blocked ${formatRelativeTime(item.blockedAt, tickNow)}`
                        : `Custom rule · Blocked ${formatRelativeTime(item.blockedAt, tickNow)}`}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleDomainBlock(item.domain)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Allow domain
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
