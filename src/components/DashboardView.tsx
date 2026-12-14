import {
  ArrowRight,
  Bookmark,
  BookOpen,
  ClipboardCheck,
  FileDown,
  Flame,
  RotateCcw,
  Shuffle,
  Target,
  AlertCircle,
} from 'lucide-react';
import type {
  ChapterMeta,
  PracticeFilter,
  QuizQuestion,
  UserProgressState,
} from '../types/quiz';
import { VoteSpotlightCard } from './VoteComponents';
import { formatDuration } from '../utils/vietnamese';

interface DashboardViewProps {
  chapters: ChapterMeta[];
  questions: QuizQuestion[];
  progress: UserProgressState;
  onStartPractice: (chapterId: number | 'all', filter?: PracticeFilter, shuffle?: boolean) => void;
  onGoExam: () => void;
  onVoteClick: () => void;
  onResetProgress: () => void;
}

export function DashboardView({
  chapters,
  questions,
  progress,
  onStartPractice,
  onGoExam,
  onVoteClick,
  onResetProgress,
}: DashboardViewProps) {
  const totalQuestions = questions.length;
  const answeredIds = Object.keys(progress.answers);
  const correctCount = answeredIds.filter((id) => progress.answers[id]?.status === 'correct').length;
  const wrongCount = answeredIds.filter((id) => progress.answers[id]?.status === 'wrong').length;
  const masteryPct = Math.round((correctCount / totalQuestions) * 100);
  const accuracyPct =
    answeredIds.length > 0 ? Math.round((correctCount / answeredIds.length) * 100) : 0;

  return (
    <div className="space-y-8 animate-fade-slide">
      {/* Hero Editorial Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 surface-card rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-hairline)] text-xs font-semibold text-[var(--text-secondary)]">
              <BookOpen className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
              Đối chiếu chuẩn Giáo trình Triết học Mác - Lênin 2021
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] leading-[1.15]">
              Chinh phục 370 câu trắc nghiệm Triết học cùng{' '}
              <span className="italic text-[var(--accent-gold)]">UTT Tempest</span>
            </h1>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-2xl">
              Luyện tập theo từng chương có dẫn chứng số trang giáo trình tức thì, thi thử bấm giờ thang 10 và tự động gom các câu hay sai để cày trước giờ G.
            </p>
          </div>

          <div className="space-y-4">
            {/* Progress Bar */}
            <div>
              <div className="flex items-center justify-between text-xs font-medium mb-1.5">
                <span className="text-[var(--text-secondary)]">
                  Tiến độ nắm vững ngân hàng câu hỏi
                </span>
                <span className="font-mono-num font-bold text-[var(--text-primary)]">
                  {correctCount}/{totalQuestions} câu ({masteryPct}%)
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[var(--accent-indigo)] transition-all duration-500"
                  style={{ width: `${masteryPct}%` }}
                />
              </div>
            </div>

            {/* Primary Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onStartPractice('all', 'unanswered', false)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm bg-[var(--accent-indigo)] text-[var(--bg-surface)] dark:text-[#14123a] hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer"
              >
                {answeredIds.length > 0 ? 'Tiếp tục ôn câu chưa làm' : 'Bắt đầu luyện tập ngay'}
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onGoExam}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] active:scale-[0.98] transition-all cursor-pointer"
              >
                <ClipboardCheck className="w-4 h-4 text-[var(--accent-gold)]" />
                Thi thử 40 câu / 45p
              </button>

              <a
                href="./UTT-Tempest-370-Cau-Triet-Hoc-Mac-Lenin.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl font-semibold text-sm bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] active:scale-[0.98] transition-all"
              >
                <FileDown className="w-4 h-4 text-[var(--status-correct)]" />
                Tải PDF 370 câu
              </a>
            </div>
          </div>
        </div>

        {/* Right Spotlight: UTT.Tempest UV21 */}
        <div className="lg:col-span-5 flex flex-col">
          <VoteSpotlightCard hasVoted={progress.hasClickedVote} onVoteClick={onVoteClick} />
        </div>
      </section>

      {/* Quick Stats Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="surface-card rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between text-[var(--text-muted)] text-xs font-medium">
            <span>Tỷ lệ chính xác</span>
            <Target className="w-4 h-4 text-[var(--status-correct)]" />
          </div>
          <div className="mt-2 font-mono-num text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
            {accuracyPct}%
          </div>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Trên {answeredIds.length} câu đã làm
          </p>
        </div>

        <div className="surface-card rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between text-[var(--text-muted)] text-xs font-medium">
            <span>Chuỗi đúng tốt nhất</span>
            <Flame className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 font-mono-num text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
            {progress.bestStreak}
          </div>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Hiện tại: {progress.currentStreak} câu liên tiếp
          </p>
        </div>

        <button
          type="button"
          onClick={() => onStartPractice('all', 'wrong', false)}
          className="surface-card rounded-2xl p-4 sm:p-5 text-left hover:border-[var(--status-wrong-border)] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-[var(--text-muted)] text-xs font-medium">
            <span>Câu đang sai</span>
            <AlertCircle className="w-4 h-4 text-[var(--status-wrong)]" />
          </div>
          <div className="mt-2 font-mono-num text-2xl sm:text-3xl font-bold text-[var(--status-wrong)]">
            {wrongCount}
          </div>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            {wrongCount > 0 ? 'Bấm để ôn lại ngay →' : 'Tuyệt vời, chưa có câu sai'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onStartPractice('all', 'bookmarked', false)}
          className="surface-card rounded-2xl p-4 sm:p-5 text-left hover:border-amber-400/50 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-[var(--text-muted)] text-xs font-medium">
            <span>Đã gắn sao</span>
            <Bookmark className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 font-mono-num text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
            {progress.bookmarks.length}
          </div>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            {progress.bookmarks.length > 0 ? 'Bấm để mở sổ tay →' : 'Gắn sao câu khó để nhớ'}
          </p>
        </button>
      </section>

      {/* 3 Chapters Grid */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
              Ôn tập theo từng Chương
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Chọn chương muốn luyện hoặc trộn ngẫu nhiên toàn bộ câu hỏi.
            </p>
          </div>
          {answeredIds.length > 0 && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Bạn có chắc muốn đặt lại toàn bộ tiến độ làm bài?')) {
                  onResetProgress();
                }
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--status-wrong)] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Đặt lại tiến độ
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {chapters.map((chapter) => {
            const chQuestions = questions.filter((q) => q.chapterId === chapter.id);
            const chCorrect = chQuestions.filter(
              (q) => progress.answers[q.id]?.status === 'correct'
            ).length;
            const chWrong = chQuestions.filter(
              (q) => progress.answers[q.id]?.status === 'wrong'
            ).length;
            const chPct = Math.round((chCorrect / chapter.count) * 100);

            return (
              <div
                key={chapter.id}
                className="surface-card rounded-2xl p-5 flex flex-col justify-between gap-5 hover:border-[var(--border-strong)] transition-all"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-mono-num font-bold bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-hairline)]">
                      {chapter.shortTitle}
                    </span>
                    <span className="text-xs font-mono-num font-semibold text-[var(--text-muted)]">
                      {chapter.count} câu
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-[var(--text-primary)] leading-snug">
                    {chapter.title}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {chapter.description}
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-[var(--status-correct)] font-medium">
                        Đúng {chCorrect}/{chapter.count}
                      </span>
                      {chWrong > 0 && (
                        <span className="text-[var(--status-wrong)] font-medium">
                          Sai {chWrong}
                        </span>
                      )}
                    </div>
                    <div className="h-2 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[var(--status-correct)] transition-all duration-500"
                        style={{ width: `${chPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onStartPractice(chapter.id, 'all', false)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-[var(--accent-indigo)] text-[var(--bg-surface)] dark:text-[#14123a] hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer"
                    >
                      Luyện tập
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onStartPractice(chapter.id, 'all', true)}
                      title="Trộn ngẫu nhiên câu hỏi trong chương này"
                      className="p-2.5 rounded-xl bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-hairline)] active:scale-[0.98] transition-all cursor-pointer"
                    >
                      <Shuffle className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Mock Exam History */}
      {progress.examHistory.length > 0 && (
        <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">
            Lịch sử Thi thử gần đây
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {progress.examHistory.slice(0, 6).map((exam) => (
              <div
                key={exam.id}
                className="surface-elevated rounded-xl p-3.5 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono-num text-lg font-bold text-[var(--text-primary)]">
                      {exam.score10.toFixed(2)}
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-[var(--accent-gold-soft)] text-[var(--accent-gold-text)]">
                      {exam.grade}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    Đúng {exam.correct}/{exam.total} · {formatDuration(exam.durationSec)}
                  </p>
                </div>
                <span className="text-[11px] font-mono-num text-[var(--text-muted)]">
                  {new Date(exam.date).toLocaleDateString('vi-VN')}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
