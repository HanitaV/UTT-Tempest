import {
  BookOpen,
  ClipboardCheck,
  Heart,
  LayoutDashboard,
  Moon,
  Search,
  Sun,
  Trophy,
} from 'lucide-react';
import type { AppTab } from '../types/quiz';
import { VOTE_URL } from './VoteComponents';

interface HeaderProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  hasVoted: boolean;
  onVoteClick: () => void;
  wrongCount: number;
}

const NAV_ITEMS: { id: AppTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Tổng quan', icon: LayoutDashboard },
  { id: 'practice', label: 'Luyện tập', icon: BookOpen },
  { id: 'exam', label: 'Thi thử', icon: ClipboardCheck },
  { id: 'lookup', label: 'Tra cứu', icon: Search },
];

export function Header({
  activeTab,
  onSelectTab,
  theme,
  onToggleTheme,
  hasVoted,
  onVoteClick,
  wrongCount,
}: HeaderProps) {
  return (
    <>
      <header className="sticky top-0 z-40 backdrop-blur-md bg-[var(--bg-canvas)]/90 border-b border-[var(--border-hairline)]">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onSelectTab('dashboard')}
            className="flex items-center gap-2.5 text-left group cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-[#14123a] border border-amber-400/40 flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
              <span className="font-mono-num font-bold text-amber-400 text-sm tracking-tighter">
                UT
              </span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-base tracking-tight text-[var(--text-primary)]">
                  UTT Tempest
                </span>
                <span className="hidden sm:inline-block text-[10px] font-mono-num font-semibold px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-hairline)]">
                  370 CÂU
                </span>
              </div>
              <p className="text-[11px] text-[var(--text-muted)] leading-none mt-0.5">
                Triết học Mác-Lênin · Giáo trình 2021
              </p>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`relative flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                  {item.id === 'lookup' && wrongCount > 0 && (
                    <span className="ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-mono-num font-bold bg-rose-500/15 text-[var(--status-wrong)]">
                      {wrongCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <a
              href={VOTE_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onVoteClick}
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                hasVoted
                  ? 'bg-emerald-500/12 text-[var(--status-correct)] border border-[var(--status-correct-border)]'
                  : 'bg-[#14123a] text-amber-300 border border-amber-400/40 hover:bg-[#1e1b52]'
              }`}
            >
              {hasVoted ? (
                <>
                  <Heart className="w-3.5 h-3.5 fill-current" />
                  Vía A+ · UV21
                </>
              ) : (
                <>
                  <Trophy className="w-3.5 h-3.5" />
                  Vote UV21
                </>
              )}
            </a>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
              className="p-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[var(--bg-surface)]/95 backdrop-blur-md border-t border-[var(--border-hairline)] px-2 py-1.5">
        <div className="grid grid-cols-4 gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[var(--accent-indigo)] bg-[var(--bg-elevated)] font-semibold'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                <span>{item.label}</span>
                {item.id === 'lookup' && wrongCount > 0 && (
                  <span className="absolute top-1 right-3 w-2 h-2 rounded-full bg-rose-500" />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
