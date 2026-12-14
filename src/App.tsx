import { useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import rawDataset from './data/questions.generated.json';
import type { AppTab, PracticeFilter, QuizDataset } from './types/quiz';
import { useQuizStore } from './hooks/useQuizStore';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { PracticeView } from './components/PracticeView';
import { ExamView } from './components/ExamView';
import { LookupView } from './components/LookupView';
import {
  MilestoneVoteModal,
  TopSupportRibbon,
  VOTE_URL,
} from './components/VoteComponents';

const dataset = rawDataset as QuizDataset;

export function App() {
  const {
    state,
    showMilestoneVoteModal,
    recordAnswer,
    toggleBookmark,
    recordExamResult,
    markVoted,
    dismissVoteModal,
    toggleTheme,
    resetProgress,
  } = useQuizStore();

  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [practiceConfig, setPracticeConfig] = useState<{
    chapterId: number | 'all';
    filter: PracticeFilter;
    shuffle: boolean;
  }>({
    chapterId: 'all',
    filter: 'all',
    shuffle: false,
  });

  const wrongCount = Object.values(state.answers).filter((a) => a.status === 'wrong').length;

  const handleStartPractice = (
    chapterId: number | 'all',
    filter: PracticeFilter = 'all',
    shuffle = false
  ) => {
    setPracticeConfig({ chapterId, filter, shuffle });
    setActiveTab('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col pb-20 md:pb-0">
      <Analytics />
      <TopSupportRibbon hasVoted={state.hasClickedVote} onVoteClick={markVoted} />

      <Header
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        theme={state.theme}
        onToggleTheme={toggleTheme}
        hasVoted={state.hasClickedVote}
        onVoteClick={markVoted}
        wrongCount={wrongCount}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 sm:py-8">
        {activeTab === 'dashboard' && (
          <DashboardView
            chapters={dataset.chapters}
            questions={dataset.questions}
            progress={state}
            onStartPractice={handleStartPractice}
            onGoExam={() => {
              setActiveTab('exam');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onVoteClick={markVoted}
            onResetProgress={resetProgress}
          />
        )}

        {activeTab === 'practice' && (
          <PracticeView
            chapters={dataset.chapters}
            questions={dataset.questions}
            progress={state}
            initialChapter={practiceConfig.chapterId}
            initialFilter={practiceConfig.filter}
            initialShuffle={practiceConfig.shuffle}
            onAnswer={recordAnswer}
            onToggleBookmark={toggleBookmark}
          />
        )}

        {activeTab === 'exam' && (
          <ExamView
            questions={dataset.questions}
            hasVoted={state.hasClickedVote}
            onVoteClick={markVoted}
            onRecordExam={recordExamResult}
          />
        )}

        {activeTab === 'lookup' && (
          <LookupView
            questions={dataset.questions}
            progress={state}
            onToggleBookmark={toggleBookmark}
            onPracticeFiltered={(filter) => handleStartPractice('all', filter, false)}
          />
        )}
      </main>

      <footer className="border-t border-[var(--border-hairline)] mt-10">
        <div className="max-w-6xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--text-muted)]">
          <p>
            <strong className="text-[var(--text-primary)]">UTT Tempest</strong> · Ngân hàng 370 câu Triết học Mác-Lênin (Đối chiếu Giáo trình 2021).
          </p>
          <a
            href={VOTE_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={markVoted}
            className="font-semibold text-[var(--accent-gold)] hover:underline"
          >
            Ủng hộ Đội UTT.Tempest (UV21) tại UTT Award 2026 ↗
          </a>
        </div>
      </footer>

      <MilestoneVoteModal
        open={showMilestoneVoteModal}
        answeredCount={state.totalAnsweredSession}
        streak={state.currentStreak}
        onVoteClick={markVoted}
        onDismiss={dismissVoteModal}
      />
    </div>
  );
}

export default App;
