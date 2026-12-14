import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Flag,
  Play,
  RotateCcw,
  Send,
  XCircle,
} from 'lucide-react';
import type { ExamRecord, QuizQuestion } from '../types/quiz';
import { formatDuration, getAcademicGrade } from '../utils/vietnamese';
import { VoteSpotlightCard } from './VoteComponents';
import { launchCelebrationConfetti } from '../utils/confetti';

interface ExamViewProps {
  questions: QuizQuestion[];
  hasVoted: boolean;
  onVoteClick: () => void;
  onRecordExam: (record: ExamRecord, wrongIds: string[], correctIds: string[]) => void;
}

interface ExamPreset {
  id: string;
  title: string;
  subtitle: string;
  count: number;
  minutes: number;
  distribution: [number, number, number];
}

const PRESETS: ExamPreset[] = [
  {
    id: 'standard',
    title: 'Đề tiêu chuẩn học phần',
    subtitle: 'Phân bổ chuẩn 3 chương (6 Ch.1 · 17 Ch.2 · 17 Ch.3)',
    count: 40,
    minutes: 45,
    distribution: [6, 17, 17],
  },
  {
    id: 'sprint',
    title: 'Đề nước rút nhanh',
    subtitle: 'Kiểm tra phản xạ nhanh (4 Ch.1 · 8 Ch.2 · 8 Ch.3)',
    count: 20,
    minutes: 20,
    distribution: [4, 8, 8],
  },
  {
    id: 'marathon',
    title: 'Đề thử thách tổng lực',
    subtitle: 'Rà soát diện rộng (10 Ch.1 · 25 Ch.2 · 25 Ch.3)',
    count: 60,
    minutes: 60,
    distribution: [10, 25, 25],
  },
];

function sampleRandom<T>(items: T[], n: number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, n);
}

export function ExamView({
  questions,
  hasVoted,
  onVoteClick,
  onRecordExam,
}: ExamViewProps) {
  const [phase, setPhase] = useState<'setup' | 'running' | 'result'>('setup');
  const [examQuestions, setExamQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<string[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(45 * 60);
  const [totalSeconds, setTotalSeconds] = useState(45 * 60);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong'>('wrong');

  const startExam = (preset: ExamPreset) => {
    const c1 = sampleRandom(
      questions.filter((q) => q.chapterId === 1),
      preset.distribution[0]
    );
    const c2 = sampleRandom(
      questions.filter((q) => q.chapterId === 2),
      preset.distribution[1]
    );
    const c3 = sampleRandom(
      questions.filter((q) => q.chapterId === 3),
      preset.distribution[2]
    );
    const combined = sampleRandom([...c1, ...c2, ...c3], preset.count);

    setExamQuestions(combined);
    setAnswers({});
    setFlagged([]);
    setCurrentIdx(0);
    setTotalSeconds(preset.minutes * 60);
    setSecondsLeft(preset.minutes * 60);
    setPhase('running');
  };

  const finishExam = () => {
    const correctIds: string[] = [];
    const wrongIds: string[] = [];

    for (const q of examQuestions) {
      if (answers[q.id] === q.correctOptionId) {
        correctIds.push(q.id);
      } else {
        wrongIds.push(q.id);
      }
    }

    const score10 = Number(((correctIds.length / examQuestions.length) * 10).toFixed(2));
    const grade = getAcademicGrade(score10).letter;
    const durationSec = Math.max(1, totalSeconds - secondsLeft);

    onRecordExam(
      {
        id: `exam-${Date.now()}`,
        date: Date.now(),
        total: examQuestions.length,
        correct: correctIds.length,
        score10,
        grade,
        durationSec,
      },
      wrongIds,
      correctIds
    );

    if (score10 >= 8.0) {
      launchCelebrationConfetti();
    }

    setReviewFilter(wrongIds.length > 0 ? 'wrong' : 'all');
    setPhase('result');
  };

  useEffect(() => {
    if (phase !== 'running') return;
    if (secondsLeft <= 0) {
      finishExam();
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => s - 1);
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, secondsLeft]);

  const resultStats = useMemo(() => {
    if (phase !== 'result') return null;
    const correct = examQuestions.filter((q) => answers[q.id] === q.correctOptionId).length;
    const score10 = Number(((correct / examQuestions.length) * 10).toFixed(2));
    const gradeInfo = getAcademicGrade(score10);
    const byChapter = ([1, 2, 3] as const).map((cid) => {
      const qs = examQuestions.filter((q) => q.chapterId === cid);
      const ok = qs.filter((q) => answers[q.id] === q.correctOptionId).length;
      return { chapterId: cid, total: qs.length, correct: ok };
    });
    return { correct, score10, gradeInfo, byChapter };
  }, [phase, examQuestions, answers]);

  if (phase === 'setup') {
    return (
      <div className="max-w-4xl mx-auto space-y-6 animate-fade-slide">
        <div className="space-y-2">
          <h1 className="font-editorial text-3xl font-bold text-[var(--text-primary)]">
            Phòng Thi thử Bấm giờ
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)]">
            Đề thi được bốc ngẫu nhiên cân đối cả 3 chương, chấm điểm thang 10.0 chuẩn đại học và tự động lưu các câu sai vào sổ tay ôn tập.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PRESETS.map((preset) => (
            <div
              key={preset.id}
              className="surface-card rounded-2xl p-5 flex flex-col justify-between gap-5 hover:border-[var(--border-strong)] transition-all"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-mono-num font-bold text-[var(--accent-gold)]">
                  <span>{preset.count} CÂU</span>
                  <span>{preset.minutes} PHÚT</span>
                </div>
                <h2 className="text-lg font-bold text-[var(--text-primary)]">
                  {preset.title}
                </h2>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {preset.subtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={() => startExam(preset)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[var(--accent-indigo)] text-[var(--bg-surface)] dark:text-[#14123a] hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                Bắt đầu làm bài
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (phase === 'running') {
    const q = examQuestions[currentIdx];
    const answeredCount = Object.keys(answers).length;
    const isFlagged = flagged.includes(q.id);
    const isLowTime = secondsLeft <= 180;

    return (
      <div className="space-y-5 animate-fade-slide">
        {/* Sticky Exam Top Bar */}
        <div className="surface-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl font-mono-num text-sm font-bold border ${
                isLowTime
                  ? 'bg-[var(--status-wrong-bg)] text-[var(--status-wrong)] border-[var(--status-wrong-border)]'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border-[var(--border-hairline)]'
              }`}
            >
              <Clock className="w-4 h-4" />
              {formatDuration(secondsLeft)}
            </div>
            <span className="text-xs sm:text-sm text-[var(--text-secondary)]">
              Đã khoanh{' '}
              <strong className="font-mono-num text-[var(--text-primary)]">
                {answeredCount}/{examQuestions.length}
              </strong>
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              const unanswered = examQuestions.length - answeredCount;
              const msg =
                unanswered > 0
                  ? `Bạn còn ${unanswered} câu chưa chọn đáp án. Vẫn muốn nộp bài?`
                  : 'Xác nhận nộp bài và xem điểm ngay?';
              if (window.confirm(msg)) finishExam();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-amber-400 text-[#14123a] hover:bg-amber-300 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            Nộp bài
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Active Exam Question */}
          <div className="lg:col-span-8 surface-card rounded-2xl p-5 sm:p-8 space-y-6">
            <div className="flex items-center justify-between gap-2">
              <span className="px-2.5 py-1 rounded-lg text-xs font-mono-num font-bold bg-[var(--bg-elevated)] text-[var(--text-primary)]">
                Câu {currentIdx + 1} / {examQuestions.length} · Chương {q.chapterId}
              </span>
              <button
                type="button"
                onClick={() =>
                  setFlagged((prev) =>
                    prev.includes(q.id) ? prev.filter((id) => id !== q.id) : [...prev, q.id]
                  )
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                  isFlagged
                    ? 'bg-amber-500/15 border-amber-400/50 text-amber-600 dark:text-amber-300'
                    : 'bg-[var(--bg-elevated)] border-[var(--border-hairline)] text-[var(--text-secondary)]'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                {isFlagged ? 'Đã cắm cờ' : 'Cắm cờ xem lại'}
              </button>
            </div>

            <h2 className="text-lg sm:text-[19px] font-semibold text-[var(--text-primary)] leading-relaxed">
              {q.question}
            </h2>

            <div className="space-y-2.5">
              {q.options.map((opt) => {
                const selected = answers[q.id] === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))}
                    className={`w-full min-h-[54px] p-3.5 rounded-xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
                      selected
                        ? 'bg-[var(--accent-indigo)]/10 border-[var(--accent-indigo)] text-[var(--text-primary)]'
                        : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] hover:bg-[var(--bg-elevated)]/60'
                    }`}
                  >
                    <span
                      className={`shrink-0 w-7 h-7 rounded-lg flex items-center justify-center font-mono-num text-xs font-bold mt-0.5 ${
                        selected
                          ? 'bg-[var(--accent-indigo)] text-[var(--bg-surface)] dark:text-[#14123a]'
                          : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {opt.label}
                    </span>
                    <span className="text-sm sm:text-[15px] leading-relaxed">{opt.text}</span>
                  </button>
                );
              })}
            </div>

            <div className="pt-2 flex items-center justify-between border-t border-[var(--border-hairline)]">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => i - 1)}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-[var(--bg-elevated)] text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
              >
                ← Câu trước
              </button>
              <button
                type="button"
                disabled={currentIdx >= examQuestions.length - 1}
                onClick={() => setCurrentIdx((i) => i + 1)}
                className="px-5 py-2 rounded-xl text-sm font-semibold bg-[var(--accent-indigo)] text-[var(--bg-surface)] dark:text-[#14123a] disabled:opacity-40 cursor-pointer"
              >
                Câu tiếp →
              </button>
            </div>
          </div>

          {/* Exam Navigator */}
          <aside className="lg:col-span-4 surface-card rounded-2xl p-4 space-y-3">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">Phiếu trả lời</h3>
            <div className="grid grid-cols-5 sm:grid-cols-8 lg:grid-cols-5 gap-1.5">
              {examQuestions.map((item, idx) => {
                const isDone = Boolean(answers[item.id]);
                const isFlg = flagged.includes(item.id);
                const isCurr = idx === currentIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`relative h-9 rounded-lg border font-mono-num text-xs font-semibold cursor-pointer ${
                      isDone
                        ? 'bg-[var(--accent-indigo)] text-[var(--bg-surface)] dark:text-[#14123a] border-transparent'
                        : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-hairline)]'
                    } ${isCurr ? 'ring-2 ring-amber-400' : ''}`}
                  >
                    {idx + 1}
                    {isFlg && (
                      <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-amber-400" />
                    )}
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      </div>
    );
  }

  // Result Phase
  const reviewList =
    reviewFilter === 'wrong'
      ? examQuestions.filter((q) => answers[q.id] !== q.correctOptionId)
      : examQuestions;

  return (
    <div className="space-y-6 animate-fade-slide">
      {resultStats && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 surface-card rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Kết quả bài thi thử
                </p>
                <div className="mt-1 flex items-baseline gap-3">
                  <span className="font-mono-num text-5xl font-extrabold text-[var(--text-primary)]">
                    {resultStats.score10.toFixed(2)}
                  </span>
                  <span className="text-lg font-mono-num text-[var(--text-muted)]">/ 10</span>
                  <span className="px-3 py-1 rounded-xl text-sm font-bold bg-[var(--accent-gold-soft)] text-[var(--accent-gold-text)]">
                    Điểm {resultStats.gradeInfo.letter}
                  </span>
                </div>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  {resultStats.gradeInfo.label} · Đúng{' '}
                  <strong>
                    {resultStats.correct}/{examQuestions.length}
                  </strong>{' '}
                  câu trong {formatDuration(Math.max(1, totalSeconds - secondsLeft))}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setPhase('setup')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-hairline)] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Thi đề mới
              </button>
            </div>

            {/* Chapter breakdown */}
            <div className="grid grid-cols-3 gap-3">
              {resultStats.byChapter.map((ch) => {
                const pct = ch.total > 0 ? Math.round((ch.correct / ch.total) * 100) : 0;
                return (
                  <div key={ch.chapterId} className="surface-elevated rounded-xl p-3.5">
                    <div className="text-xs font-semibold text-[var(--text-muted)]">
                      Chương {ch.chapterId}
                    </div>
                    <div className="mt-1 font-mono-num text-lg font-bold text-[var(--text-primary)]">
                      {ch.correct}/{ch.total}
                    </div>
                    <div className="mt-1.5 h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[var(--status-correct)]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Peak-End CRO Touchpoint: UV21 Spotlight right on Result Screen */}
          <div className="lg:col-span-5">
            <VoteSpotlightCard hasVoted={hasVoted} onVoteClick={onVoteClick} compact />
          </div>
        </div>
      )}

      {/* Detailed Review */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">
            Xem lại chi tiết đáp án
          </h2>
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">
            <button
              type="button"
              onClick={() => setReviewFilter('wrong')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                reviewFilter === 'wrong'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Chỉ xem câu sai
            </button>
            <button
              type="button"
              onClick={() => setReviewFilter('all')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                reviewFilter === 'all'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Tất cả ({examQuestions.length})
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {reviewList.map((q, idx) => {
            const chosenId = answers[q.id];
            const isCorrect = chosenId === q.correctOptionId;
            const chosenOpt = q.options.find((o) => o.id === chosenId);
            return (
              <div key={q.id} className="surface-card rounded-2xl p-5 space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm sm:text-base font-semibold text-[var(--text-primary)]">
                    <span className="font-mono-num text-[var(--text-muted)] mr-2">
                      #{idx + 1} (Ch.{q.chapterId}-C.{q.number})
                    </span>
                    {q.question}
                  </p>
                  {isCorrect ? (
                    <CheckCircle2 className="shrink-0 w-5 h-5 text-[var(--status-correct)]" />
                  ) : (
                    <XCircle className="shrink-0 w-5 h-5 text-[var(--status-wrong)]" />
                  )}
                </div>

                {!isCorrect && (
                  <p className="text-xs sm:text-sm text-[var(--status-wrong)]">
                    Bạn chọn:{' '}
                    {chosenOpt ? `${chosenOpt.label}. ${chosenOpt.text}` : 'Chưa chọn đáp án'}
                  </p>
                )}

                <p className="text-xs sm:text-sm text-[var(--status-correct)] font-medium">
                  Đáp án đúng: {q.answerLetter}. {q.answerText}
                </p>
                <p className="text-xs text-[var(--text-muted)] italic">{q.citation}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
