import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  Eye,
  EyeOff,
  Play,
  Search,
  X,
} from 'lucide-react';
import type { PracticeFilter, QuizQuestion, UserProgressState } from '../types/quiz';
import { normalizeVi } from '../utils/vietnamese';

interface LookupViewProps {
  questions: QuizQuestion[];
  progress: UserProgressState;
  onToggleBookmark: (id: string) => void;
  onPracticeFiltered: (filter: PracticeFilter) => void;
}

export function LookupView({
  questions,
  progress,
  onToggleBookmark,
  onPracticeFiltered,
}: LookupViewProps) {
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<'all' | 'wrong' | 'bookmarked'>('all');
  const [chapterFilter, setChapterFilter] = useState<number | 'all'>('all');
  const [hideAnswers, setHideAnswers] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const results = useMemo(() => {
    const qNorm = normalizeVi(query);
    return questions.filter((item) => {
      if (chapterFilter !== 'all' && item.chapterId !== chapterFilter) return false;
      if (scope === 'wrong' && progress.answers[item.id]?.status !== 'wrong') return false;
      if (scope === 'bookmarked' && !progress.bookmarks.includes(item.id)) return false;

      if (!qNorm) return true;
      const haystack = normalizeVi(
        `${item.question} ${item.options.map((o) => o.text).join(' ')} ${item.citation} cau ${item.number}`
      );
      return haystack.includes(qNorm);
    });
  }, [questions, query, scope, chapterFilter, progress.answers, progress.bookmarks]);

  const wrongTotal = Object.values(progress.answers).filter((a) => a.status === 'wrong').length;

  return (
    <div className="space-y-5 animate-fade-slide">
      <div className="surface-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
              Tra cứu nhanh 370 Câu & Sổ tay
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
              Tìm tức thì có dấu hoặc không dấu theo nội dung câu hỏi, đáp án, hoặc số trang (VD: "tr. 96", "co so ha tang").
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setHideAnswers((v) => !v);
              setRevealedIds({});
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-hairline)] cursor-pointer"
          >
            {hideAnswers ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            {hideAnswers ? 'Hiện tất cả đáp án' : 'Ẩn đáp án để tự nhẩm'}
          </button>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nhập từ khóa cần tìm... (VD: phep bien chung, Angghen, tr. 145)"
            className="w-full pl-10 pr-10 py-3 rounded-xl text-sm bg-[var(--bg-elevated)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-[var(--border-hairline)] focus:outline-none focus:border-[var(--accent-indigo)]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Xóa từ khóa"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Scope & Chapter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setScope('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                scope === 'all'
                  ? 'bg-[var(--accent-indigo)] text-[var(--bg-surface)] dark:text-[#14123a] border-transparent'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-hairline)]'
              }`}
            >
              Tất cả ({questions.length})
            </button>
            <button
              type="button"
              onClick={() => setScope('wrong')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                scope === 'wrong'
                  ? 'bg-[var(--status-wrong)] text-white border-transparent'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-hairline)]'
              }`}
            >
              <AlertCircle className="w-3.5 h-3.5" />
              Câu đang sai ({wrongTotal})
            </button>
            <button
              type="button"
              onClick={() => setScope('bookmarked')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                scope === 'bookmarked'
                  ? 'bg-amber-400 text-[#14123a] border-transparent'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-hairline)]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              Đã gắn sao ({progress.bookmarks.length})
            </button>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={String(chapterFilter)}
              onChange={(e) =>
                setChapterFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
              }
              aria-label="Lọc theo chương"
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-hairline)] cursor-pointer"
            >
              <option value="all">Mọi chương</option>
              <option value="1">Chương 1</option>
              <option value="2">Chương 2</option>
              <option value="3">Chương 3</option>
            </select>

            {(scope === 'wrong' || scope === 'bookmarked') && results.length > 0 && (
              <button
                type="button"
                onClick={() => onPracticeFiltered(scope)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--accent-indigo)] text-[var(--bg-surface)] dark:text-[#14123a] cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                Luyện nhóm này
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="text-xs font-medium text-[var(--text-muted)] px-1">
        Hiển thị <strong className="font-mono-num text-[var(--text-primary)]">{results.length}</strong> câu hỏi
      </div>

      {/* Results List */}
      <div className="space-y-3">
        {results.slice(0, 80).map((q) => {
          const isBookmarked = progress.bookmarks.includes(q.id);
          const showAnswer = !hideAnswers || Boolean(revealedIds[q.id]);

          return (
            <div key={q.id} className="surface-card rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="inline-block text-[11px] font-mono-num font-bold text-[var(--accent-gold)]">
                    Chương {q.chapterId} · Câu {q.number}
                  </span>
                  <h3 className="text-sm sm:text-base font-semibold text-[var(--text-primary)] leading-relaxed">
                    {q.question}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleBookmark(q.id)}
                  aria-label="Gắn sao câu hỏi"
                  className={`p-2 rounded-xl border cursor-pointer ${
                    isBookmarked
                      ? 'bg-amber-500/15 border-amber-400/50 text-amber-500'
                      : 'bg-[var(--bg-elevated)] border-[var(--border-hairline)] text-[var(--text-muted)]'
                  }`}
                >
                  <Bookmark className="w-4 h-4" />
                </button>
              </div>

              {showAnswer ? (
                <div className="rounded-xl p-3 bg-[var(--status-correct-bg)] border border-[var(--status-correct-border)] space-y-1">
                  <p className="text-xs sm:text-sm font-semibold text-[var(--status-correct)]">
                    Đáp án {q.answerLetter}. {q.answerText}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] italic">{q.citation}</p>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setRevealedIds((prev) => ({ ...prev, [q.id]: true }))}
                  className="text-xs font-semibold text-[var(--accent-gold)] hover:underline cursor-pointer"
                >
                  Bấm để xem đáp án & trang giáo trình →
                </button>
              )}
            </div>
          );
        })}

        {results.length > 80 && (
          <p className="text-center text-xs text-[var(--text-muted)] py-3">
            Đang hiển thị 80/{results.length} kết quả đầu tiên. Hãy nhập thêm từ khóa để thu hẹp tìm kiếm.
          </p>
        )}
      </div>
    </div>
  );
}
