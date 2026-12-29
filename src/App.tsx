import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Ban,
  Globe,
  Laptop,
  Menu,
  Moon,
  Pause,
  Play,
  Router,
  Sun,
  X,
} from 'lucide-react';
import { BlockedView } from './components/BlockedView';
import { DeviceInspectorDrawer } from './components/DeviceInspectorDrawer';
import { DevicesView } from './components/DevicesView';
import { DomainsView } from './components/DomainsView';
import { OverviewView } from './components/OverviewView';
import { useNetworkSimulation } from './hooks/useNetworkSimulation';
import { NavSection, TimeRange } from './types/network';

const THEME_KEY = 'meridian_router_theme_v1';

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: typeof Activity;
}> = [
  { id: 'overview', label: 'Overview', icon: Activity },
  { id: 'devices', label: 'Devices', icon: Laptop },
  { id: 'domains', label: 'Domains', icon: Globe },
  { id: 'blocked', label: 'Blocked', icon: Ban },
];

const TIME_RANGES: Array<{ id: TimeRange; label: string }> = [
  { id: 'live', label: 'Live' },
  { id: '1h', label: '1h' },
  { id: '24h', label: '24h' },
  { id: '7d', label: '7d' },
];

export default function App() {
  const [activeNav, setActiveNav] = useState<NavSection>('overview');
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);
  const [domainJumpQuery, setDomainJumpQuery] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  const sim = useNetworkSimulation();

  const selectedDevice = selectedDeviceId
    ? sim.devices.find((d) => d.id === selectedDeviceId) ?? null
    : null;

  const handleNavigate = (section: NavSection) => {
    setActiveNav(section);
    setMobileMenuOpen(false);
  };

  const handleSelectDomain = useCallback((domain: string) => {
    setDomainJumpQuery(domain);
    setActiveNav('domains');
  }, []);

  const handleClearDomainJump = useCallback(() => {
    setDomainJumpQuery(null);
  }, []);

  const activeNavLabel =
    NAV_ITEMS.find((item) => item.id === activeNav)?.label ?? 'Overview';

  const totalBlockedCount =
    sim.blockedDevices.length + sim.blockedDomainsList.length;

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Brand Wordmark */}
      <div className="h-16 px-6 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <Router className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
          <span className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap">
            Meridian
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close menu"
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Primary Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive
                      ? 'text-blue-600 dark:text-blue-400'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                />
                {item.label}
              </span>
              {item.id === 'devices' && (
                <span className="text-xs font-mono tabular-nums text-slate-400 dark:text-slate-500">
                  {sim.devices.length}
                </span>
              )}
              {item.id === 'domains' && (
                <span className="text-xs font-mono tabular-nums text-slate-400 dark:text-slate-500">
                  {sim.aggregatedDomains.length}
                </span>
              )}
              {item.id === 'blocked' && totalBlockedCount > 0 && (
                <span className="text-xs font-mono tabular-nums font-medium text-red-600 dark:text-red-400">
                  {totalBlockedCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Controls */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3 shrink-0">
        <button
          type="button"
          onClick={() => setIsDark((prev) => !prev)}
          className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2">
            {isDark ? (
              <Sun className="w-4 h-4 text-slate-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-500" />
            )}
            {isDark ? 'Light mode' : 'Dark mode'}
          </span>
        </button>

        <p className="px-3 text-[11px] leading-relaxed text-slate-400 dark:text-slate-500">
          Simulated local network traffic. Blocked devices, domains, and custom
          labels are saved in your browser.
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[82vw] bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 h-full shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Breadcrumb on left, segmented timeframe + primary live toggle on right */}
        <header className="sticky top-0 z-20 h-16 px-4 sm:px-6 lg:px-8 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0 whitespace-nowrap">
              <span className="hidden sm:inline text-slate-400 dark:text-slate-500">
                Network
              </span>
              <span className="hidden sm:inline text-slate-300 dark:text-slate-700">
                /
              </span>
              <h1 className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                {activeNavLabel}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div
              className="hidden sm:flex items-center gap-0.5 p-1 bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/70 rounded-lg"
              role="group"
              aria-label="Time range"
            >
              {TIME_RANGES.map((range) => (
                <button
                  key={range.id}
                  type="button"
                  onClick={() => sim.setTimeRange(range.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    sim.timeRange === range.id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {range.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => sim.setIsLive((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                sim.isLive
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200'
                  : 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {sim.isLive ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  Pause Live
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  Resume Live
                </>
              )}
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1440px] w-full mx-auto">
          {/* Mobile time range selector */}
          <div className="sm:hidden mb-4 flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg w-fit">
            {TIME_RANGES.map((range) => (
              <button
                key={range.id}
                type="button"
                onClick={() => sim.setTimeRange(range.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  sim.timeRange === range.id
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {range.label}
              </button>
            ))}
          </div>

          {activeNav === 'overview' && (
            <OverviewView
              devices={sim.devices}
              aggregatedDomains={sim.aggregatedDomains}
              sharedDomainsCount={sim.sharedDomainsCount}
              aggregateHistory={sim.aggregateHistory}
              topConsumer={sim.topConsumer}
              totalDownloadMbps={sim.totalDownloadMbps}
              totalUploadMbps={sim.totalUploadMbps}
              totalLiveMbps={sim.totalLiveMbps}
              totalPeriodDataMB={sim.totalPeriodDataMB}
              multiplier={sim.multiplier}
              blockedDevicesCount={sim.blockedDevices.length}
              timeRange={sim.timeRange}
              isDark={isDark}
              onSelectDevice={(id) => setSelectedDeviceId(id)}
              onToggleDeviceBlock={(id) => sim.toggleDeviceBlock(id)}
              onSelectDomain={handleSelectDomain}
              onNavigate={handleNavigate}
            />
          )}

          {activeNav === 'devices' && (
            <DevicesView
              devices={sim.devices}
              totalLiveMbps={sim.totalLiveMbps}
              totalPeriodDataMB={sim.totalPeriodDataMB}
              multiplier={sim.multiplier}
              timeRange={sim.timeRange}
              topConsumerId={sim.topConsumer?.id ?? null}
              onSelectDevice={(id) => setSelectedDeviceId(id)}
              onToggleDeviceBlock={(id) => sim.toggleDeviceBlock(id)}
              onSelectDomain={handleSelectDomain}
            />
          )}

          {activeNav === 'domains' && (
            <DomainsView
              aggregatedDomains={sim.aggregatedDomains}
              tickNow={sim.tickNow}
              initialDomainQuery={domainJumpQuery}
              onClearInitialQuery={handleClearDomainJump}
              onSelectDevice={(id) => setSelectedDeviceId(id)}
              onToggleDomainBlock={(domain) => sim.toggleDomainBlock(domain)}
            />
          )}

          {activeNav === 'blocked' && (
            <BlockedView
              devices={sim.devices}
              blockedDevices={sim.blockedDevices}
              blockedDomainsList={sim.blockedDomainsList}
              tickNow={sim.tickNow}
              onToggleDeviceBlock={(id) => sim.toggleDeviceBlock(id)}
              onToggleDomainBlock={(domain) => sim.toggleDomainBlock(domain)}
              onSelectDevice={(id) => setSelectedDeviceId(id)}
              onSelectDomain={handleSelectDomain}
              onResetAllRules={sim.resetAllRules}
            />
          )}
        </main>
      </div>

      {/* Device Inspector Slide-over */}
      <DeviceInspectorDrawer
        device={selectedDevice}
        blockedDomainsMap={sim.blockedDomainsMap}
        multiplier={sim.multiplier}
        tickNow={sim.tickNow}
        isDark={isDark}
        onClose={() => setSelectedDeviceId(null)}
        onToggleDeviceBlock={(id) => sim.toggleDeviceBlock(id)}
        onToggleDomainBlock={(domain) => sim.toggleDomainBlock(domain)}
        onRenameDevice={sim.renameDevice}
        onSelectDomain={handleSelectDomain}
      />

      {/* Undo Toast Notification */}
      {sim.toast && (
        <div
          className="fixed bottom-5 right-5 z-50 max-w-sm flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-lg text-xs"
          role="status"
          aria-live="polite"
        >
          <span className="leading-snug">{sim.toast.message}</span>
          {sim.toast.undoLabel && sim.toast.onUndo && (
            <button
              type="button"
              onClick={() => {
                sim.toast?.onUndo?.();
                sim.dismissToast();
              }}
              className="font-semibold underline underline-offset-2 whitespace-nowrap shrink-0 cursor-pointer hover:opacity-80"
            >
              {sim.toast.undoLabel}
            </button>
          )}
          <button
            type="button"
            onClick={sim.dismissToast}
            aria-label="Dismiss notification"
            className="p-0.5 opacity-70 hover:opacity-100 cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
