export interface QuizOption {
  id: string;
  rawLabel: string;
  label: string;
  isDuplicateLabel: boolean;
  text: string;
}

export interface QuizQuestion {
  id: string;
  chapterId: 1 | 2 | 3;
  chapterTitle: string;
  number: number;
  question: string;
  options: QuizOption[];
  correctOptionId: string;
  answerLetter: string;
  answerText: string;
  citation: string;
}

export interface ChapterMeta {
  id: 1 | 2 | 3;
  slug: string;
  shortTitle: string;
  title: string;
  description: string;
  count: number;
}

export interface QuizDataset {
  generatedAt: string;
  totalQuestions: number;
  chapters: ChapterMeta[];
  questions: QuizQuestion[];
}

export type QuestionStatus = 'correct' | 'wrong';

export interface QuestionProgress {
  status: QuestionStatus;
  wrongCount: number;
  lastAnsweredAt: number;
}

export interface ExamRecord {
  id: string;
  date: number;
  total: number;
  correct: number;
  score10: number;
  grade: string;
  durationSec: number;
}

export interface UserProgressState {
  answers: Record<string, QuestionProgress>;
  bookmarks: string[];
  currentStreak: number;
  bestStreak: number;
  totalAnsweredSession: number;
  examHistory: ExamRecord[];
  hasClickedVote: boolean;
  votePromptDismissedAt: number;
  theme: 'light' | 'dark';
}

export type AppTab = 'dashboard' | 'practice' | 'exam' | 'lookup';

export type PracticeFilter = 'all' | 'unanswered' | 'wrong' | 'bookmarked';
