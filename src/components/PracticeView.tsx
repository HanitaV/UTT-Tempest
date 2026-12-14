import { useEffect, useMemo, useState } from 'react';
import {
  BookMarked,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flame,
  Grid,
  Keyboard,
  Shuffle,
  XCircle,
} from 'lucide-react';
import type {
  ChapterMeta,
  PracticeFilter,
  QuizQuestion,
  UserProgressState,
} from '../types/quiz';

interface PracticeViewProps {
  chapters: ChapterMeta[];
  questions: QuizQuestion[];
  progress: UserProgressState;
  initialChapter: number | 'all';
  initialFilter: PracticeFilter;
  initialShuffle: boolean;
  onAnswer: (questionId: string, isCorrect: boolean) => void;
  onToggleBookmark: (questionId: string) => void;
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function PracticeView({
  chapters,
  questions,
  progress,
  initialChapter,
  initialFilter,
  initialShuffle,
  onAnswer,
  onToggleBookmark,
}: PracticeViewProps) {
  const [chapterId, setChapterId] = useState<number | 'all'>(initialChapter);
  const [filter, setFilter] = useState<PracticeFilter>(initialFilter);
  const [shuffleSeed, setShuffleSeed] = useState(initialShuffle ? 1 : 0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedByQuestion, setSelectedByQuestion] = useState<Record<string, string>>({});
  const [showPalette, setShowPalette] = useState(false);

  useEffect(() => {
    setChapterId(initialChapter);
    setFilter(initialFilter);
    setShuffleSeed(initialShuffle ? Date.now() : 0);
    setCurrentIndex(0);
  }, [initialChapter, initialFilter, initialShuffle]);

  const filteredQuestions = useMemo(() => {
    let list = questions.filter((q) => {
      if (chapterId !== 'all' && q.chapterId !== chapterId) return false;
      if (filter === 'unanswered') return !progress.answers[q.id];
      if (filter === 'wrong') return progress.answers[q.id]?.status === 'wrong';
      if (filter === 'bookmarked') return progress.bookmarks.includes(q.id);
      return true;
    });
    if (shuffleSeed > 0) {
      list = shuffleArray(list);
    }
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questions, chapterId, filter, shuffleSeed]);

  const safeIndex = Math.min(currentIndex, Math.max(0, filteredQuestions.length - 1));
  const currentQuestion = filteredQuestions[safeIndex];
  const selectedOptionId = currentQuestion ? selectedByQuestion[currentQuestion.id] : undefined;
  const isRevealed = Boolean(selectedOptionId);
  const isBookmarked = currentQuestion
    ? progress.bookmarks.includes(currentQuestion.id)
    : false;

  const handleSelectOption = (optionId: string) => {
    if (!currentQuestion || selectedByQuestion[currentQuestion.id]) return;
    setSelectedByQuestion((prev) => ({ ...prev, [currentQuestion.id]: optionId }));
    onAnswer(currentQuestion.id, optionId === currentQuestion.correctOptionId);
  };

  const handleNext = () => {
    if (safeIndex < filteredQuestions.length - 1) {
      setCurrentIndex(safeIndex + 1);
    }
  };

  const handlePrev = () => {
    if (safeIndex > 0) {
      setCurrentIndex(safeIndex - 1);
    }
  };

  // Keyboard shortcuts for fast desktop studying
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (!currentQuestion) return;

      const key = e.key.toLowerCase();
      if (key === 'arrowright' || key === 'enter' || key === ' ') {
        if (isRevealed) {
          e.preventDefault();
          handleNext();
        }
        return;
      }
      if (key === 'arrowleft') {
        e.preventDefault();
        handlePrev();
        return;
      }
      if (key === 's') {
        e.preventDefault();
        onToggleBookmark(currentQuestion.id);
        return;
      }

      if (!isRevealed) {
        const numIdx = ['1', '2', '3', '4', '5'].indexOf(key);
        if (numIdx !== -1 && currentQuestion.options[numIdx]) {
          e.preventDefault();
          handleSelectOption(currentQuestion.options[numIdx].id);
          return;
        }
        const letterIdx = ['a', 'b', 'c', 'd'].indexOf(key);
        if (letterIdx !== -1 && currentQuestion.options[letterIdx]) {
          e.preventDefault();
          handleSelectOption(currentQuestion.options[letterIdx].id);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div className="space-y-5 animate-fade-slide">
      {/* Control Bar */}
      <div className="surface-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={String(chapterId)}
            onChange={(e) => {
              const val = e.target.value;
              setChapterId(val === 'all' ? 'all' : Number(val));
              setCurrentIndex(0);
            }}
            aria-label="Chọn chương"
            className="px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-hairline)] cursor-pointer"
          >
            <option value="all">Tất cả 3 chương (370 câu)</option>
            {chapters.map((ch) => (
              <option key={ch.id} value={ch.id}>
                {ch.shortTitle}: {ch.title} ({ch.count})
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">
            {(
              [
                ['all', 'Tất cả'],
                ['unanswered', 'Chưa làm'],
                ['wrong', 'Đang sai'],
                ['bookmarked', 'Gắn sao'],
              ] as [PracticeFilter, string][]
            ).map(([fId, label]) => (
              <button
                key={fId}
                type="button"
                onClick={() => {
                  setFilter(fId);
                  setCurrentIndex(0);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  filter === fId
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs font-semibold'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {progress.currentStreak >= 2 && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-300 text-xs font-mono-num font-bold">
              <Flame className="w-3.5 h-3.5" />
              {progress.currentStreak}
            </span>
          )}

          <button
            type="button"
            onClick={() => {
              setShuffleSeed(Date.now());
              setCurrentIndex(0);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-hairline)] cursor-pointer"
            title="Trộn ngẫu nhiên danh sách hiện tại"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Trộn câu</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPalette((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-hairline)] cursor-pointer"
          >
            <Grid className="w-3.5 h-3.5" />
            <span>Bảng câu</span>
          </button>
        </div>
      </div>

      {/* Empty State */}
      {!currentQuestion ? (
        <div className="surface-card rounded-2xl p-10 text-center space-y-3">
          <p className="text-lg font-bold text-[var(--text-primary)]">
            Không có câu hỏi nào trong bộ lọc này
          </p>
          <p className="text-sm text-[var(--text-secondary)]">
            Hãy chuyển sang bộ lọc "Tất cả" hoặc chọn chương khác để tiếp tục luyện tập.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setCurrentIndex(0);
            }}
            className="mt-2 px-4 py-2 rounded-xl text-sm font-semibold bg-[var(--accent-indigo)] text-[var(--bg-surface)] dark:text-[#14123a] cursor-pointer"
          >
            Xem tất cả câu hỏi
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Main Question Card */}
          <div className={`${showPalette ? 'lg:col-span-8' : 'lg:col-span-12 max-w-3xl mx-auto w-full'} space-y-4`}>
            <div className="surface-card rounded-2xl p-5 sm:p-8 space-y-6">
              {/* Question Meta */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-1 rounded-lg text-xs font-mono-num font-bold bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-hairline)]">
                    Câu {safeIndex + 1} / {filteredQuestions.length}
                  </span>
                  <span className="text-xs font-medium text-[var(--text-muted)]">
                    Chương {currentQuestion.chapterId} · Câu gốc #{currentQuestion.number}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleBookmark(currentQuestion.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                    isBookmarked
                      ? 'bg-amber-500/15 border-amber-400/50 text-amber-600 dark:text-amber-300'
                      : 'bg-[var(--bg-elevated)] border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <BookMarked className="w-3.5 h-3.5" />
                  {isBookmarked ? 'Đã gắn sao' : 'Gắn sao'}
                </button>
              </div>

              {/* Question Stem */}
              <h2 className="text-lg sm:text-[20px] font-semibold text-[var(--text-primary)] leading-relaxed">
                {currentQuestion.question}
              </h2>

              {/* Options */}
              <div className="space-y-3">
                {currentQuestion.options.map((opt, idx) => {
                  const isSelected = selectedOptionId === opt.id;
                  const isCorrectOpt = opt.id === currentQuestion.correctOptionId;

                  let stateStyle =
                    'bg-[var(--bg-surface)] border-[var(--border-hairline)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)]/60';
                  let badgeStyle =
                    'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-hairline)]';

                  if (isRevealed) {
                    if (isCorrectOpt) {
                      stateStyle =
                        'bg-[var(--status-correct-bg)] border-[var(--status-correct-border)] text-[var(--text-primary)]';
                      badgeStyle = 'bg-[var(--status-correct)] text-white border-transparent';
                    } else if (isSelected && !isCorrectOpt) {
                      stateStyle =
                        'bg-[var(--status-wrong-bg)] border-[var(--status-wrong-border)] text-[var(--text-primary)]';
                      badgeStyle = 'bg-[var(--status-wrong)] text-white border-transparent';
                    } else {
                      stateStyle =
                        'bg-[var(--bg-surface)] border-[var(--border-hairline)] opacity-60';
                    }
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={isRevealed}
                      onClick={() => handleSelectOption(opt.id)}
                      className={`w-full min-h-[56px] p-3.5 sm:p-4 rounded-xl border text-left flex items-start gap-3.5 transition-all active:scale-[0.995] ${
                        isRevealed ? 'cursor-default' : 'cursor-pointer'
                      } ${stateStyle}`}
                    >
                      <span
                        className={`shrink-0 w-7 h-7 rounded-lg flex items-center justify-center font-mono-num text-xs font-bold mt-0.5 ${badgeStyle}`}
                      >
                        {opt.label}
                      </span>
                      <span className="flex-1 text-sm sm:text-[15px] leading-relaxed">
                        {opt.text}
                      </span>
                      {!isRevealed && (
                        <span className="hidden sm:inline-block shrink-0 text-[11px] font-mono-num text-[var(--text-muted)] mt-1">
                          {idx + 1}
                        </span>
                      )}
                      {isRevealed && isCorrectOpt && (
                        <CheckCircle2 className="shrink-0 w-5 h-5 text-[var(--status-correct)] mt-0.5" />
                      )}
                      {isRevealed && isSelected && !isCorrectOpt && (
                        <XCircle className="shrink-0 w-5 h-5 text-[var(--status-wrong)] mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Citation & Explanation Reveal */}
              {isRevealed && (
                <div className="animate-fade-slide rounded-xl p-4 bg-[var(--bg-elevated)] border border-[var(--border-hairline)] space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--accent-gold)]">
                    <BookOpen className="w-4 h-4" />
                    Đối chiếu Giáo trình 2021
                  </div>
                  <p className="text-sm text-[var(--text-primary)] leading-relaxed">
                    <strong>Đáp án {currentQuestion.answerLetter}.</strong>{' '}
                    {currentQuestion.answerText}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] italic">
                    Tham chiếu: {currentQuestion.citation}
                  </p>
                </div>
              )}

              {/* Navigation Footer */}
              <div className="pt-2 flex items-center justify-between gap-3 border-t border-[var(--border-hairline)]">
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={safeIndex === 0}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-hairline)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Câu trước
                </button>

                <span className="hidden md:inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                  <Keyboard className="w-3.5 h-3.5" />
                  Phím 1-4 chọn · Enter/→ tiếp · S gắn sao
                </span>

                <button
                  type="button"
                  onClick={handleNext}
                  disabled={safeIndex >= filteredQuestions.length - 1}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[var(--accent-indigo)] text-[var(--bg-surface)] dark:text-[#14123a] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  Câu tiếp
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Question Palette Sidebar */}
          {showPalette && (
            <aside className="lg:col-span-4 surface-card rounded-2xl p-4 space-y-3 lg:sticky lg:top-20">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  Bản đồ câu hỏi ({filteredQuestions.length})
                </h3>
                <div className="flex items-center gap-2 text-[10px] text-[var(--text-muted)]">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[var(--status-correct)]" /> Đúng
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[var(--status-wrong)]" /> Sai
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-6 sm:grid-cols-8 lg:grid-cols-6 gap-1.5 max-h-[420px] overflow-y-auto pr-1">
                {filteredQuestions.map((q, idx) => {
                  const status = progress.answers[q.id]?.status;
                  const isCurrent = idx === safeIndex;
                  const bookmarked = progress.bookmarks.includes(q.id);

                  let cls =
                    'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-hairline)]';
                  if (status === 'correct') {
                    cls =
                      'bg-[var(--status-correct-bg)] text-[var(--status-correct)] border-[var(--status-correct-border)]';
                  } else if (status === 'wrong') {
                    cls =
                      'bg-[var(--status-wrong-bg)] text-[var(--status-wrong)] border-[var(--status-wrong-border)]';
                  }

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      className={`relative h-9 rounded-lg border font-mono-num text-xs font-semibold transition-all cursor-pointer ${cls} ${
                        isCurrent ? 'ring-2 ring-[var(--accent-indigo)] ring-offset-1 ring-offset-[var(--bg-surface)]' : ''
                      }`}
                    >
                      {idx + 1}
                      {bookmarked && (
                        <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-amber-400" />
                      )}
                    </button>
                  );
                })}
              </div>
            </aside>
          )}
        </div>
      )}
    </div>
  );
}
