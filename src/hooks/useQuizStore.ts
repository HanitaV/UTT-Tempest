import { useCallback, useEffect, useState } from 'react';
import type { ExamRecord, UserProgressState } from '../types/quiz';
import { DEFAULT_PROGRESS, loadProgress, saveProgress } from '../utils/storage';
import { launchCelebrationConfetti } from '../utils/confetti';
import { VOTE_DEADLINE_MS } from '../components/VoteComponents';

export function useQuizStore() {
  const [state, setState] = useState<UserProgressState>(() => loadProgress());
  const [showMilestoneVoteModal, setShowMilestoneVoteModal] = useState(false);

  useEffect(() => {
    saveProgress(state);
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  const recordAnswer = useCallback((questionId: string, isCorrect: boolean) => {
    setState((prev) => {
      const existing = prev.answers[questionId];
      const nextStreak = isCorrect ? prev.currentStreak + 1 : 0;
      const nextBest = Math.max(prev.bestStreak, nextStreak);
      const nextTotalSession = prev.totalAnsweredSession + 1;

      const isBeforeDeadline = Date.now() < VOTE_DEADLINE_MS;
      const shouldTriggerModal =
        isBeforeDeadline &&
        !prev.hasClickedVote &&
        ((nextTotalSession === 15 && prev.votePromptDismissedAt === 0) ||
          (nextStreak === 5 && nextTotalSession >= 10 && prev.votePromptDismissedAt === 0) ||
          (prev.votePromptDismissedAt > 0 &&
            nextTotalSession - prev.votePromptDismissedAt >= 25));

      if (shouldTriggerModal) {
        setTimeout(() => setShowMilestoneVoteModal(true), 450);
      }

      return {
        ...prev,
        answers: {
          ...prev.answers,
          [questionId]: {
            status: isCorrect ? 'correct' : 'wrong',
            wrongCount: (existing?.wrongCount ?? 0) + (isCorrect ? 0 : 1),
            lastAnsweredAt: Date.now(),
          },
        },
        currentStreak: nextStreak,
        bestStreak: nextBest,
        totalAnsweredSession: nextTotalSession,
      };
    });
  }, []);

  const toggleBookmark = useCallback((questionId: string) => {
    setState((prev) => {
      const exists = prev.bookmarks.includes(questionId);
      return {
        ...prev,
        bookmarks: exists
          ? prev.bookmarks.filter((id) => id !== questionId)
          : [...prev.bookmarks, questionId],
      };
    });
  }, []);

  const recordExamResult = useCallback(
    (record: ExamRecord, wrongIds: string[], correctIds: string[]) => {
      setState((prev) => {
        const nextAnswers = { ...prev.answers };
        for (const id of correctIds) {
          const existing = nextAnswers[id];
          nextAnswers[id] = {
            status: 'correct',
            wrongCount: existing?.wrongCount ?? 0,
            lastAnsweredAt: Date.now(),
          };
        }
        for (const id of wrongIds) {
          const existing = nextAnswers[id];
          nextAnswers[id] = {
            status: 'wrong',
            wrongCount: (existing?.wrongCount ?? 0) + 1,
            lastAnsweredAt: Date.now(),
          };
        }
        return {
          ...prev,
          answers: nextAnswers,
          examHistory: [record, ...prev.examHistory].slice(0, 12),
        };
      });
    },
    []
  );

  const markVoted = useCallback(() => {
    launchCelebrationConfetti();
    setShowMilestoneVoteModal(false);
    setState((prev) => ({
      ...prev,
      hasClickedVote: true,
    }));
  }, []);

  const dismissVoteModal = useCallback(() => {
    setShowMilestoneVoteModal(false);
    setState((prev) => ({
      ...prev,
      votePromptDismissedAt: prev.totalAnsweredSession,
    }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const resetProgress = useCallback(() => {
    setState((prev) => ({
      ...DEFAULT_PROGRESS,
      hasClickedVote: prev.hasClickedVote,
      theme: prev.theme,
    }));
  }, []);

  return {
    state,
    showMilestoneVoteModal,
    setShowMilestoneVoteModal,
    recordAnswer,
    toggleBookmark,
    recordExamResult,
    markVoted,
    dismissVoteModal,
    toggleTheme,
    resetProgress,
  };
}
