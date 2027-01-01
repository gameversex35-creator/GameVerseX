import type { NewsHubTabId } from '../types/newsHub.types';

export interface NewsHubTabsProps {
  activeTab: NewsHubTabId;
  onChange: (tab: NewsHubTabId) => void;
}

const TABS: readonly { id: NewsHubTabId; label: string }[] = [
  { id: 'gaming-news', label: 'Gaming News' },
  { id: 'game-updates', label: 'Game Updates' },
  { id: 'upcoming-games', label: 'Upcoming Games' },
] as const;

export function NewsHubTabs({ activeTab, onChange }: NewsHubTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="News Hub sections"
      className="flex items-center gap-3 overflow-x-auto border-b border-white/12 sm:gap-6"
    >
      {TABS.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`newshub-tab-${tab.id}`}
            aria-selected={isActive}
            aria-controls={`newshub-panel-${tab.id}`}
            onClick={() => onChange(tab.id)}
            className={`relative whitespace-nowrap shrink-0 border-b-2 px-0.5 pb-3 text-xs font-medium transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white/50 sm:px-1 sm:text-sm ${
              isActive
                ? 'border-white text-white'
                : 'border-transparent text-[#9a9a9a] hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
