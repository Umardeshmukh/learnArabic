import React from 'react';
import {
  BookOpen,
  Compass,
  Dumbbell,
  Flame,
  Gem,
  Heart,
  Home,
  Languages,
  Sparkles,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { LangMode, UserProgressState } from '../types/curriculum';
import { MascotOwl } from './MascotOwl';

export type ActiveTab = 'learn' | 'letters' | 'guidebooks' | 'practice' | 'profile';

interface AppShellProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onGoHomeLanding: () => void;
  progress: UserProgressState;
  onChangeLangMode: (mode: LangMode) => void;
  onToggleSound: () => void;
  onRefillHearts: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: ActiveTab; label: string; labelUr: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'learn', label: 'Learn', labelUr: 'اسباق', icon: Compass },
  { id: 'letters', label: 'Letters & Harakat', labelUr: 'حروف و حرکات', icon: Languages },
  { id: 'guidebooks', label: 'Grammar Tables', labelUr: 'قواعد و جداول', icon: BookOpen },
  { id: 'practice', label: 'Practice Hub', labelUr: 'مشق و دہرائی', icon: Dumbbell },
  { id: 'profile', label: 'Profile', labelUr: 'پروفائل', icon: User },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeTab,
  onSelectTab,
  onGoHomeLanding,
  progress,
  onChangeLangMode,
  onToggleSound,
  onRefillHearts,
  children,
}) => {
  const dailyPct = Math.min(100, Math.round((progress.dailyXpEarned / progress.dailyXpGoal) * 100));

  return (
    <div className="min-h-screen bg-white text-[#4B4B4B]">
      {/* Mobile Top Stats Bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b-2 border-[#E5E5E5] bg-white px-3 py-2.5 lg:hidden">
        <button
          type="button"
          onClick={onGoHomeLanding}
          className="flex shrink-0 items-center gap-1.5 text-base font-black text-[#58CC02]"
        >
          <MascotOwl size={26} />
          <span className="hidden xs:inline sm:inline">lisanul quran</span>
        </button>

        <div className="flex items-center gap-2.5 text-xs font-extrabold sm:gap-3 sm:text-sm">
          <span className="flex items-center gap-1 text-[#FF9600]">
            <Flame className="h-4 w-4 fill-[#FF9600]" />
            {progress.streakDays}
          </span>
          <span className="flex items-center gap-1 text-[#1CB0F6]">
            <Gem className="h-4 w-4 fill-[#1CB0F6]" />
            {progress.gems}
          </span>
          <span className="flex items-center gap-1 text-[#FF4B4B]">
            <Heart className="h-4 w-4 fill-[#FF4B4B]" />
            {progress.hearts}
          </span>
          <button
            type="button"
            onClick={() =>
              onChangeLangMode(
                progress.langMode === 'en'
                  ? 'bilingual'
                  : progress.langMode === 'bilingual'
                    ? 'ur'
                    : 'en',
              )
            }
            aria-label="Cycle display language"
            className="cursor-pointer rounded-lg border-2 border-[#E5E5E5] bg-[#F7F7F7] px-2 py-1 text-[11px] font-black text-[#1CB0F6]"
          >
            {progress.langMode === 'en' ? 'EN' : progress.langMode === 'bilingual' ? 'EN+UR' : 'اردو'}
          </button>
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={progress.soundMuted ? 'Unmute audio' : 'Mute audio'}
            className="cursor-pointer rounded-lg p-1 text-[#777777] hover:bg-[#F7F7F7]"
          >
            {progress.soundMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <div className="mx-auto flex max-w-[1260px]">
        {/* Left Fixed Sidebar (Desktop) */}
        <aside className="sticky top-0 hidden h-screen w-[256px] shrink-0 flex-col justify-between border-r-2 border-[#E5E5E5] bg-white px-4 py-6 lg:flex">
          <div>
            <button
              type="button"
              onClick={onGoHomeLanding}
              className="mb-7 flex cursor-pointer items-center gap-2.5 px-3"
            >
              <MascotOwl size={38} />
              <span className="text-[22px] font-black tracking-tight text-[#58CC02]">
                lisanul quran
              </span>
            </button>

            <nav className="flex flex-col gap-1.5" aria-label="Primary Navigation">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectTab(item.id)}
                    className={`flex cursor-pointer items-center gap-3.5 rounded-xl border-2 px-3.5 py-3 text-left transition ${
                      active
                        ? 'border-[#84D8FF] bg-[#DDF4FF] text-[#1899D6]'
                        : 'border-transparent text-[#777777] hover:bg-[#F7F7F7]'
                    }`}
                  >
                    <Icon className="h-6 w-6 shrink-0" />
                    <div className="flex flex-col">
                      <span className="text-[13px] font-extrabold tracking-wider uppercase">
                        {item.label}
                      </span>
                      {progress.langMode !== 'en' && (
                        <span dir="rtl" lang="ur" className="urdu-text text-[11px] leading-tight">
                          {item.labelUr}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Language & Audio Quick Settings */}
          <div className="space-y-3 border-t-2 border-[#E5E5E5] pt-4">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#AFAFAF]">
                Language
              </span>
              <button
                type="button"
                onClick={onToggleSound}
                title={progress.soundMuted ? 'Unmute audio' : 'Mute audio'}
                className="cursor-pointer rounded-lg p-1.5 text-[#777777] hover:bg-[#F7F7F7]"
              >
                {progress.soundMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
            </div>
            <div className="grid grid-cols-3 gap-1 rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-1">
              {(['en', 'bilingual', 'ur'] as LangMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onChangeLangMode(mode)}
                  className={`cursor-pointer rounded-lg py-1.5 text-[11px] font-extrabold transition ${
                    progress.langMode === mode
                      ? 'bg-white text-[#1CB0F6] shadow-xs'
                      : 'text-[#777777] hover:text-[#4B4B4B]'
                  }`}
                >
                  {mode === 'en' ? 'EN' : mode === 'bilingual' ? 'EN+UR' : 'اردو'}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onGoHomeLanding}
              className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-xs font-extrabold uppercase tracking-wider text-[#777777] hover:bg-[#F7F7F7]"
            >
              <Home className="h-4 w-4" />
              Landing Page
            </button>
          </div>
        </aside>

        {/* Center Main Content */}
        <main className="min-w-0 flex-1 px-3.5 pt-4 pb-24 sm:px-8 sm:pt-6 lg:pb-12">
          {/* Compact Daily Goal & Heart Banner on mobile/tablet (<xl) */}
          {activeTab === 'learn' && (
            <div className="mx-auto mb-4 flex max-w-[640px] flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#E5E5E5] bg-white px-4 py-3 xl:hidden">
              <div className="min-w-[160px] flex-1">
                <div className="flex items-center justify-between text-xs font-extrabold">
                  <span className="text-[#4B4B4B]">Daily XP Goal</span>
                  <span className="text-[#58CC02]">
                    {progress.dailyXpEarned} / {progress.dailyXpGoal} XP
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#E5E5E5]">
                  <div className="duo-progress-fill h-full" style={{ width: `${dailyPct}%` }} />
                </div>
              </div>
              {progress.hearts < progress.maxHearts && (
                <button
                  type="button"
                  onClick={onRefillHearts}
                  className="duo-btn duo-btn-red !h-8 !px-3 !text-[11px]"
                >
                  Refill Hearts
                </button>
              )}
            </div>
          )}
          {children}
        </main>

        {/* Right Gamification Panel */}
        <aside className="sticky top-0 hidden h-screen w-[340px] shrink-0 flex-col gap-5 px-5 py-6 xl:flex">
          {/* Top Stats Row */}
          <div className="flex items-center justify-between rounded-2xl border-2 border-[#E5E5E5] bg-white px-4 py-3">
            <div className="flex items-center gap-1.5 font-black text-[#FF9600]" title="Daily Streak">
              <Flame className="h-6 w-6 fill-[#FF9600]" />
              <span>{progress.streakDays}</span>
            </div>
            <div className="flex items-center gap-1.5 font-black text-[#1CB0F6]" title="Gems">
              <Gem className="h-6 w-6 fill-[#1CB0F6]" />
              <span>{progress.gems}</span>
            </div>
            <div className="flex items-center gap-1.5 font-black text-[#FF4B4B]" title="Hearts">
              <Heart className="h-6 w-6 fill-[#FF4B4B]" />
              <span>{progress.hearts}</span>
            </div>
          </div>

          {/* Daily XP Goal Card */}
          <div className="rounded-2xl border-2 border-[#E5E5E5] bg-white p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-[#4B4B4B]">Daily XP Goal</h3>
              <span className="text-sm font-extrabold text-[#58CC02]">
                {progress.dailyXpEarned} / {progress.dailyXpGoal} XP
              </span>
            </div>
            <div className="mt-3 h-4 w-full overflow-hidden rounded-full bg-[#E5E5E5]">
              <div className="duo-progress-fill h-full" style={{ width: `${dailyPct}%` }} />
            </div>
            <p className="mt-2.5 text-xs font-bold text-[#777777]">
              Total earned: <span className="text-[#4B4B4B]">{progress.totalXp} XP</span> • Goal:{' '}
              {progress.dailyGoalMinutes} min/day
            </p>
          </div>

          {/* Daily Quests */}
          <div className="rounded-2xl border-2 border-[#E5E5E5] bg-white p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-black text-[#4B4B4B]">Daily Quests</h3>
              <Sparkles className="h-5 w-5 text-[#FFC800]" />
            </div>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-extrabold">
                  <span>Complete 2 lessons</span>
                  <span className="text-[#FF9600]">{Math.min(2, progress.quests.lessonsToday)} / 2</span>
                </div>
                <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-[#E5E5E5]">
                  <div
                    className="h-full rounded-full bg-[#FFC800] transition-all"
                    style={{ width: `${Math.min(100, (progress.quests.lessonsToday / 2) * 100)}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-extrabold">
                  <span>Earn 30 XP today</span>
                  <span className="text-[#58CC02]">{Math.min(30, progress.quests.xpToday)} / 30</span>
                </div>
                <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-[#E5E5E5]">
                  <div
                    className="duo-progress-fill h-full"
                    style={{ width: `${Math.min(100, (progress.quests.xpToday / 30) * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Hearts Refill / Practice Nudge */}
          {progress.hearts < progress.maxHearts && (
            <div className="rounded-2xl border-2 border-[#FFDFE0] bg-[#FFF5F5] p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-black text-[#EA2B2B]">
                  {progress.hearts} / {progress.maxHearts} Hearts left
                </span>
                <Heart className="h-5 w-5 fill-[#FF4B4B] text-[#FF4B4B]" />
              </div>
              <p className="mt-1 text-xs font-bold text-[#777777]">
                Refill your hearts with Gems or review mistakes in the Practice Hub!
              </p>
              <button
                type="button"
                onClick={onRefillHearts}
                className="duo-btn duo-btn-red mt-3 !h-10 w-full !text-xs"
              >
                Refill Hearts (Free Review)
              </button>
            </div>
          )}
        </aside>
      </div>

      {/* Mobile Bottom Nav */}
      <nav
        className="fixed right-0 bottom-0 left-0 z-30 flex items-center justify-around border-t-2 border-[#E5E5E5] bg-white px-1 py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] lg:hidden"
        aria-label="Mobile Navigation"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`flex min-w-0 flex-1 cursor-pointer flex-col items-center gap-0.5 rounded-xl px-1 py-1.5 ${
                active ? 'text-[#1CB0F6]' : 'text-[#AFAFAF]'
              }`}
            >
              <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
              <span className="truncate text-[10px] font-extrabold uppercase">
                {item.label.split(' ')[0]}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
