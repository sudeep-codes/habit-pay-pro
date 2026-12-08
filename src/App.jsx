import React, { useState, useEffect } from 'react';
import { Sun, Moon, Menu, X } from 'lucide-react';
import DashboardView from './components/DashboardView';
import ProductivityView from './components/ProductivityView';
import PaymentTracker from './components/PaymentTracker';
import { getStorage, setStorage, STORAGE_KEYS } from './utils/storage';

const TABS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'productivity', label: 'To-Do & Habits' },
  { id: 'payments', label: 'Payment Tracker', beta: true },
];

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    const saved = getStorage(STORAGE_KEYS.THEME, 'light');
    return saved === 'dark' ? 'dark' : 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    setStorage(STORAGE_KEYS.THEME, theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleSelectTab = (id) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
  };

  const todayLabel = new Date().toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="min-h-screen lg:h-screen flex flex-col gap-3 px-3 py-2.5 sm:px-4 sm:py-3.5 max-w-7xl mx-auto lg:overflow-hidden">
      <header className="app-header px-3 py-2.5 sm:px-3.5 sm:py-2 flex flex-col shrink-0">
        <div className="flex items-center justify-between gap-2.5">
          {/* Title + Date (stacked below title on mobile, inline on sm+) */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
            <button
              type="button"
              onClick={() => handleSelectTab('dashboard')}
              className="brand-pill self-start sm:self-auto cursor-pointer"
              aria-label="Go to Dashboard"
            >
              HABITP@Y
            </button>
            <span
              className="text-xs sm:text-[13px] font-semibold tabular-nums"
              style={{ color: 'var(--muted)' }}
            >
              {todayLabel}
            </span>
          </div>

          {/* Desktop Tabs + Theme Toggle + Mobile Hamburger */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div
              className="hidden sm:flex flex-wrap gap-1.5"
              role="tablist"
              aria-label="Workspace modules"
            >
              {TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectTab(tab.id)}
                    className={`nb-btn inline-flex items-center gap-1.5 ${
                      isActive ? 'active' : ''
                    }`}
                  >
                    <span>{tab.label}</span>
                    {tab.beta && (
                      <span className="nb-badge text-[9.5px] px-1.5 py-0 uppercase">Beta</span>
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="nb-btn inline-flex items-center gap-1.5"
            >
              {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
              <span className="hidden xs:inline sm:inline">
                {theme === 'dark' ? 'Light' : 'Dark'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="nb-btn sm:hidden p-2 inline-flex items-center justify-center"
            >
              {mobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </div>

        {/* Smooth Mobile Dropdown Menu */}
        <div
          className={`sm:hidden grid transition-all duration-300 ease-out ${
            mobileMenuOpen ? 'grid-rows-[1fr] opacity-100 mt-2.5' : 'grid-rows-[0fr] opacity-0 mt-0'
          }`}
        >
          <div className="overflow-hidden">
            <div
              className="flex flex-col gap-1.5 pt-2 border-t"
              style={{ borderColor: 'var(--hairline)' }}
              role="tablist"
              aria-label="Mobile navigation"
            >
              {TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectTab(tab.id)}
                    className={`nb-btn w-full flex items-center justify-between ${
                      isActive ? 'active' : ''
                    }`}
                  >
                    <span>{tab.label}</span>
                    {tab.beta && (
                      <span className="nb-badge text-[9.5px] px-1.5 py-0 uppercase">Beta</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 min-h-0 flex flex-col">
        {activeTab === 'dashboard' && <DashboardView theme={theme} />}
        {activeTab === 'productivity' && <ProductivityView />}
        {activeTab === 'payments' && <PaymentTracker />}
      </main>
    </div>
  );
}

export default App;
