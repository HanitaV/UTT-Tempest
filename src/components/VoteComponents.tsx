import { useEffect, useState } from 'react';
import {
  Award,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Heart,
  Shield,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';

export const VOTE_URL = 'https://award.utt.edu.vn/ung-vien/doi-utt-tempest-uv21';
const OG_IMAGE_URL = 'https://award.utt.edu.vn/media/nominees/UV21/og-8bbe7aed.jpg';

// 00:00 ngày 16/12/2026 (GMT+7)
export const VOTE_DEADLINE_ISO = '2026-12-16T00:00:00+07:00';
export const VOTE_DEADLINE_MS = new Date(VOTE_DEADLINE_ISO).getTime();
export const VOTE_DEADLINE_LABEL = '00:00 ngày 16/12/2026';

function computeCountdown(nowMs: number) {
  const diff = Math.max(0, VOTE_DEADLINE_MS - nowMs);
  const isExpired = diff <= 0;
  const totalSec = Math.floor(diff / 1000);
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    isExpired,
    hours: pad(hours),
    minutes: pad(minutes),
    seconds: pad(seconds),
    formatted: `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`,
  };
}

export function useVoteCountdown() {
  const [countdown, setCountdown] = useState(() => computeCountdown(Date.now()));

  useEffect(() => {
    if (countdown.isExpired) return;
    const timer = window.setInterval(() => {
      setCountdown(computeCountdown(Date.now()));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [countdown.isExpired]);

  return countdown;
}

interface TopSupportRibbonProps {
  hasVoted: boolean;
  onVoteClick: () => void;
}

export function TopSupportRibbon({ hasVoted, onVoteClick }: TopSupportRibbonProps) {
  const countdown = useVoteCountdown();

  return (
    <div className="bg-[#14123a] text-[#f4f3fa] border-b border-white/10">
      <div className="max-w-6xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-[13px]">
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 font-semibold shrink-0">
            <Trophy className="w-3.5 h-3.5" />
            UTT Award 2026
          </span>

          {!countdown.isExpired && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/20 border border-rose-400/35 text-rose-200 font-mono-num font-bold shrink-0">
              <Clock className="w-3 h-3" />
              Hạn 00:00 16/12 · Còn {countdown.formatted}
            </span>
          )}

          <p className="truncate text-white/85">
            {countdown.isExpired ? (
              <>
                Cổng bình chọn đã khép lại ({VOTE_DEADLINE_LABEL}) — Cảm ơn cộng đồng UTT đã đồng hành cùng{' '}
                <strong className="text-amber-300">Đội UTT.Tempest (UV21)</strong>!
              </>
            ) : hasVoted ? (
              <>
                Cảm ơn bạn đã tiếp lửa cho <strong className="text-amber-300">Đội UTT.Tempest (UV21)</strong> — Chúc bạn A+ Triết học!
              </>
            ) : (
              <>
                Bộ 370 câu miễn phí từ <strong className="text-amber-300">UTT Tempest</strong> · Ủng hộ <strong className="text-amber-300">UV21 (Khoa CNTT)</strong>
              </>
            )}
          </p>
        </div>

        <a
          href={VOTE_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onVoteClick}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-semibold bg-amber-400 text-[#14123a] hover:bg-amber-300 transition-colors shrink-0"
        >
          {countdown.isExpired ? (
            <>
              Xem ứng viên UV21
              <ExternalLink className="w-3.5 h-3.5" />
            </>
          ) : hasVoted ? (
            <>
              <Heart className="w-3.5 h-3.5 fill-current" />
              Đã nhận Vía A+ · UV21
            </>
          ) : (
            <>
              Bình chọn nước rút
              <ExternalLink className="w-3.5 h-3.5" />
            </>
          )}
        </a>
      </div>
    </div>
  );
}

interface VoteSpotlightCardProps {
  hasVoted: boolean;
  onVoteClick: () => void;
  compact?: boolean;
}

export function VoteSpotlightCard({
  hasVoted,
  onVoteClick,
  compact = false,
}: VoteSpotlightCardProps) {
  const [imgError, setImgError] = useState(false);
  const [copied, setCopied] = useState(false);
  const countdown = useVoteCountdown();

  const handleCopyShare = async () => {
    const shareText = `Web ôn 370 câu Triết học Mác-Lênin có sẵn số trang giáo trình cực mượt (UTT Tempest): ${window.location.href} — Tiện tay ủng hộ 1 vote cho Đội UTT.Tempest (UV21) tại UTT Award 2026 trước hạn ${VOTE_DEADLINE_LABEL} nhé: ${VOTE_URL}`;
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <div className="relative overflow-hidden rounded-2xl bg-[#14123a] text-[#f4f3fa] border border-amber-400/35 shadow-[var(--shadow-float)]">
      <div
        className="pointer-events-none absolute -top-20 -right-20 w-64 h-64 rounded-full opacity-20"
        style={{
          background: 'radial-gradient(circle, #fbbf24 0%, transparent 70%)',
        }}
      />

      <div className={`relative ${compact ? 'p-5' : 'p-6 sm:p-7'} flex flex-col gap-4`}>
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              UTT Award 2026 · Mã ứng viên UV21
            </div>
            <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              Đội UTT.Tempest
            </h3>
            <p className="text-sm text-indigo-100/80 leading-relaxed">
              Khoa Công nghệ thông tin · Giải Khuyến khích{' '}
              <span className="text-amber-300 font-medium">
                Sinh viên An ninh mạng 2026
              </span>{' '}
              (Cybersecurity Student Contest).
            </p>
          </div>

          <div className="shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border border-white/15 bg-white/5 flex items-center justify-center">
            {!imgError ? (
              <img
                src={OG_IMAGE_URL}
                alt="Đội UTT.Tempest - UV21"
                className="w-full h-full object-cover"
                loading="lazy"
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-amber-300">
                <Shield className="w-8 h-8" />
                <span className="text-[10px] font-mono-num font-bold mt-1">UV21</span>
              </div>
            )}
          </div>
        </div>

        {/* Live Deadline Countdown Strip */}
        {!countdown.isExpired ? (
          <div className="rounded-xl bg-rose-500/14 border border-rose-400/30 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-200">
              <Clock className="w-4 h-4 text-amber-300 shrink-0" />
              <span>Hạn chót bình chọn: {VOTE_DEADLINE_LABEL}</span>
            </div>
            <div className="flex items-center gap-1 font-mono-num text-xs font-bold text-amber-300">
              <span className="px-2 py-0.5 rounded bg-black/35">{countdown.hours}h</span>
              <span>:</span>
              <span className="px-2 py-0.5 rounded bg-black/35">{countdown.minutes}m</span>
              <span>:</span>
              <span className="px-2 py-0.5 rounded bg-black/35">{countdown.seconds}s</span>
            </div>
          </div>
        ) : (
          <div className="rounded-xl bg-white/8 border border-white/15 px-3.5 py-2.5 text-xs text-indigo-100/85">
            Cổng bình chọn đã đóng lúc <strong>{VOTE_DEADLINE_LABEL}</strong>. Cảm ơn bạn đã đồng hành cùng Đội UTT.Tempest!
          </div>
        )}

        <div className="rounded-xl bg-white/6 border border-white/10 px-4 py-3 text-xs sm:text-sm text-indigo-100/90 leading-relaxed">
          {hasVoted ? (
            <span className="flex items-center gap-2 text-emerald-300 font-medium">
              <Award className="w-4 h-4 shrink-0" />
              Bạn đã kích hoạt Huy hiệu Vía A+ Triết Học! Cảm ơn bạn đã bình chọn cho Đội UTT.Tempest (UV21).
            </span>
          ) : (
            <>
              <strong className="text-amber-300">Đổi 5 giây bình chọn — Nhận trọn Vía A+ Triết học!</strong>{' '}
              Nếu bộ 370 câu có sẵn số trang giáo trình này giúp bạn ôn thi nhàn hơn, hãy tặng đội mình 1 lượt vote trước{' '}
              <strong className="text-white">{VOTE_DEADLINE_LABEL}</strong> nhé.
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={VOTE_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onVoteClick}
            className="btn-shimmer flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-sm sm:text-base bg-amber-400 text-[#14123a] hover:bg-amber-300 active:scale-[0.98] transition-all cursor-pointer"
          >
            <Trophy className="w-4 h-4" />
            {countdown.isExpired
              ? 'Xem hồ sơ Đội UTT.Tempest (UV21)'
              : hasVoted
                ? 'Mở lại trang bình chọn UV21'
                : 'Bình chọn cho UTT.Tempest (UV21)'}
            <ExternalLink className="w-4 h-4" />
          </a>

          <button
            type="button"
            onClick={handleCopyShare}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold bg-white/10 hover:bg-white/15 text-white border border-white/15 active:scale-[0.98] transition-all cursor-pointer"
            title="Copy link gửi vào nhóm lớp"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-300" />
                Đã copy!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Gửi nhóm lớp
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

interface MilestoneVoteModalProps {
  open: boolean;
  answeredCount: number;
  streak: number;
  onVoteClick: () => void;
  onDismiss: () => void;
}

export function MilestoneVoteModal({
  open,
  answeredCount,
  streak,
  onVoteClick,
  onDismiss,
}: MilestoneVoteModalProps) {
  const countdown = useVoteCountdown();
  if (!open || countdown.isExpired) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vote-modal-title"
    >
      <div className="animate-modal-pop relative w-full max-w-md rounded-2xl bg-[#14123a] text-[#f4f3fa] border border-amber-400/35 shadow-[var(--shadow-float)] p-6">
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Đóng thông báo"
          className="absolute top-4 right-4 p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            {streak >= 5
              ? `Chuỗi ${streak} câu đúng liên tiếp!`
              : `Đã chinh phục ${answeredCount} câu hỏi!`}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-200 text-xs font-mono-num font-bold">
            <Clock className="w-3 h-3" />
            Còn {countdown.formatted}
          </span>
        </div>

        <h3 id="vote-modal-title" className="text-xl font-bold text-white leading-snug">
          Ôn thi đang vào guồng cực mượt!
        </h3>

        <p className="mt-2.5 text-sm text-indigo-100/85 leading-relaxed">
          <strong className="text-white">UTT Tempest</strong> tổng hợp đủ 370 câu Triết học kèm trích dẫn trang giáo trình 2021 hoàn toàn miễn phí. Cổng bình chọn UTT Award 2026 sẽ đóng vào{' '}
          <strong className="text-amber-300">{VOTE_DEADLINE_LABEL}</strong> — bạn dành 5 giây bình chọn ủng hộ{' '}
          <strong className="text-amber-300">Đội UTT.Tempest (UV21 · Khoa CNTT)</strong> để nhận <em>Vía A+ Triết học</em> nhé!
        </p>

        <div className="mt-5 flex flex-col gap-2.5">
          <a
            href={VOTE_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onVoteClick}
            className="btn-shimmer w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-sm bg-amber-400 text-[#14123a] hover:bg-amber-300 active:scale-[0.98] transition-all"
          >
            <Trophy className="w-4 h-4" />
            Ủng hộ Đội UTT.Tempest (UV21) ngay
            <ExternalLink className="w-4 h-4" />
          </a>

          <button
            type="button"
            onClick={onDismiss}
            className="w-full py-2.5 rounded-xl text-xs font-medium text-indigo-200/75 hover:text-white hover:bg-white/8 transition-colors cursor-pointer"
          >
            Để lát nữa, mình ôn tiếp
          </button>
        </div>
      </div>
    </div>
  );
}
