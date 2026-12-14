import type { UserProgressState } from '../types/quiz';

const STORAGE_KEY = 'utt_tempest_progress_v1';
const LEGACY_STORAGE_KEY = 'utt_template_progress_v1';

export const DEFAULT_PROGRESS: UserProgressState = {
  answers: {},
  bookmarks: [],
  currentStreak: 0,
  bestStreak: 0,
  totalAnsweredSession: 0,
  examHistory: [],
  hasClickedVote: false,
  votePromptDismissedAt: 0,
  theme: 'light',
};

export function loadProgress(): UserProgressState {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgressState>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      answers: parsed.answers ?? {},
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(state: UserProgressState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors gracefully
  }
}
