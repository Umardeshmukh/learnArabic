import React, { useState } from 'react';
import { BookOpen, Dumbbell, Flame, Gem, Heart, RotateCcw, Trophy, Volume2 } from 'lucide-react';
import { ALPHABET_DATA, SYLLABUS_SECTIONS } from '../data/syllabus';
import { CurriculumUnit, LangMode, UserProgressState } from '../types/curriculum';
import { speakArabic } from '../utils/audio';

export const LettersReferenceView: React.FC<{ soundMuted: boolean; langMode: LangMode }> = ({
  soundMuted,
  langMode,
}) => {
  const [vowelMode, setVowelMode] = useState<'base' | 'maftuh' | 'maksur' | 'madmum'>('base');

  return (
    <div className="mx-auto max-w-[720px] space-y-6">
      <div className="rounded-2xl border-2 border-[#E5E5E5] bg-white p-6">
        <h1 className="text-2xl font-black text-[#4B4B4B]">
          Arabic Alphabet &amp; Harakat (حُرُوْفُ الْهِجَاء)
        </h1>
        <p className="mt-1 text-sm font-semibold text-[#777777]">
          From Lisan-ul-Quran Page 11: Tap any letter to hear its pronunciation and toggle Fatha,
          Kasra, and Damma.
        </p>
        {langMode !== 'en' && (
          <p dir="rtl" lang="ur" className="urdu-text mt-1 text-sm text-[#58A700]">
            صفحہ 11: کسی بھی حرف کو دبا کر آواز سنیں اور زبر، زیر، پیش تبدیل کر کے دیکھیں۔
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          {[
            { id: 'base', label: 'Base Letters' },
            { id: 'maftuh', label: 'مَفْتُوْح (Fatha ـَ)' },
            { id: 'maksur', label: 'مَكْسُوْر (Kasra ـِ)' },
            { id: 'madmum', label: 'مَضْمُوْم (Damma ـُ)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setVowelMode(tab.id as typeof vowelMode)}
              className={`cursor-pointer rounded-xl border-2 px-3.5 py-2 text-xs font-extrabold transition ${
                vowelMode === tab.id
                  ? 'border-[#84D8FF] bg-[#DDF4FF] text-[#1899D6]'
                  : 'border-[#E5E5E5] bg-[#F7F7F7] text-[#777777]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div dir="rtl" className="grid grid-cols-4 gap-2 sm:grid-cols-5 sm:gap-3 md:grid-cols-7">
        {ALPHABET_DATA.map((item) => {
          const glyph =
            vowelMode === 'maftuh'
              ? item.maftuh
              : vowelMode === 'maksur'
                ? item.maksur
                : vowelMode === 'madmum'
                  ? item.madmum
                  : item.letter;
          return (
            <button
              key={item.letter}
              type="button"
              onClick={() => speakArabic(glyph, soundMuted)}
              className="duo-choice-card flex flex-col items-center justify-center p-2.5 text-center sm:p-3.5"
            >
              <span lang="ar" className="quran-text text-2xl font-bold text-[#4B4B4B] sm:text-3xl">
                {glyph}
              </span>
              <span dir="ltr" className="mt-1.5 text-xs font-extrabold text-[#1CB0F6]">
                {item.name}
              </span>
              <span dir="ltr" className="text-[10px] font-bold text-[#AFAFAF]">
                {item.sound}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const GrammarTablesView: React.FC<{
  langMode: LangMode;
  onOpenGuidebook: (unit: CurriculumUnit) => void;
}> = ({ langMode, onOpenGuidebook }) => {
  return (
    <div className="mx-auto max-w-[740px] space-y-6">
      <div className="rounded-2xl border-2 border-[#E5E5E5] bg-white p-6">
        <h1 className="text-2xl font-black text-[#4B4B4B]">
          Lisan-ul-Quran Grammar Guidebooks (Files 1–4)
        </h1>
        <p className="mt-1 text-sm font-semibold text-[#777777]">
          Browse every chapter summary, declension chart, and verb pattern straight from the book.
        </p>
      </div>

      {SYLLABUS_SECTIONS.map((sec) => (
        <div key={sec.id} className="space-y-3">
          <h2 className="text-base font-black text-[#4B4B4B]">{sec.titleEn}</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {sec.units.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => onOpenGuidebook(u)}
                className="duo-choice-card flex items-start justify-between gap-3 p-4 text-left"
              >
                <div>
                  <span className="text-[11px] font-extrabold tracking-wider text-[#1CB0F6] uppercase">
                    Unit {u.unitNumber} • {u.bookPages}
                  </span>
                  <h3 className="mt-0.5 text-base font-black text-[#4B4B4B]">{u.titleEn}</h3>
                  {langMode !== 'en' && (
                    <p dir="rtl" lang="ur" className="urdu-text text-xs text-[#58A700]">
                      {u.titleUr}
                    </p>
                  )}
                  <p className="mt-1 text-xs font-semibold text-[#777777]">{u.subtitleEn}</p>
                </div>
                <BookOpen className="mt-1 h-5 w-5 shrink-0 text-[#1CB0F6]" />
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export const PracticeHubView: React.FC<{
  progress: UserProgressState;
  onStartMistakeReview: () => void;
  onRefillHearts: () => void;
  onStartQuickDrill: () => void;
}> = ({ progress, onStartMistakeReview, onRefillHearts, onStartQuickDrill }) => {
  return (
    <div className="mx-auto max-w-[680px] space-y-5">
      <div className="rounded-2xl border-2 border-[#E5E5E5] bg-white p-6">
        <h1 className="text-2xl font-black text-[#4B4B4B]">Practice &amp; Heart Recovery Hub</h1>
        <p className="mt-1 text-sm font-semibold text-[#777777]">
          Strengthen weak Lisan-ul-Quran rules and earn hearts back cleanly.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col justify-between rounded-2xl border-2 border-[#FFDFE0] bg-white p-5 shadow-[0_4px_0_#FFDFE0]">
          <div>
            <Heart className="h-9 w-9 fill-[#FF4B4B] text-[#FF4B4B]" />
            <h2 className="mt-3 text-lg font-black text-[#4B4B4B]">
              Hearts ({progress.hearts} / {progress.maxHearts})
            </h2>
            <p className="mt-1 text-sm font-semibold text-[#777777]">
              Restore full 5 hearts anytime to keep practicing without interruption.
            </p>
          </div>
          <button
            type="button"
            disabled={progress.hearts >= progress.maxHearts}
            onClick={onRefillHearts}
            className="duo-btn duo-btn-red mt-4 w-full"
          >
            {progress.hearts >= progress.maxHearts ? 'Hearts Full' : 'Refill to 5 Hearts'}
          </button>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border-2 border-[#84D8FF] bg-white p-5 shadow-[0_4px_0_#84D8FF]">
          <div>
            <Dumbbell className="h-9 w-9 text-[#1CB0F6]" />
            <h2 className="mt-3 text-lg font-black text-[#4B4B4B]">
              Mistake Review ({progress.mistakeExerciseIds.length})
            </h2>
            <p className="mt-1 text-sm font-semibold text-[#777777]">
              {progress.mistakeExerciseIds.length > 0
                ? 'Practice the exact exercises you missed previously.'
                : 'No recorded mistakes yet! Try a randomized Quick Drill.'}
            </p>
          </div>
          <button
            type="button"
            onClick={
              progress.mistakeExerciseIds.length > 0 ? onStartMistakeReview : onStartQuickDrill
            }
            className="duo-btn duo-btn-blue mt-4 w-full"
          >
            {progress.mistakeExerciseIds.length > 0 ? 'Review Mistakes' : 'Start Quick Drill'}
          </button>
        </div>
      </div>

      <div className="rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-5">
        <h3 className="flex items-center gap-2 text-base font-black text-[#4B4B4B]">
          <Volume2 className="h-5 w-5 text-[#1CB0F6]" />
          Quranic Root Tip (مادہ اور وزن)
        </h3>
        <p className="mt-2 text-sm font-semibold text-[#777777]">
          Remember from Page 82: once you spot the 3 root letters (e.g.{' '}
          <span dir="rtl" lang="ar" className="arabic-text font-bold text-[#4B4B4B]">
            ع ب د
          </span>
          ), patterns immediately tell you the meaning:{' '}
          <span dir="rtl" lang="ar" className="arabic-text font-bold text-[#1899D6]">
            عَبَدَ
          </span>{' '}
          (he worshipped),{' '}
          <span dir="rtl" lang="ar" className="arabic-text font-bold text-[#1899D6]">
            عَابِدٌ
          </span>{' '}
          (worshipper),{' '}
          <span dir="rtl" lang="ar" className="arabic-text font-bold text-[#1899D6]">
            مَعْبُوْدٌ
          </span>{' '}
          (worshipped one).
        </p>
      </div>
    </div>
  );
};

export const ProfileView: React.FC<{
  progress: UserProgressState;
  totalLessonsCount: number;
  onChangeLangMode: (mode: LangMode) => void;
  onToggleSound: () => void;
  onResetProgress: () => void;
}> = ({ progress, totalLessonsCount, onChangeLangMode, onToggleSound, onResetProgress }) => {
  return (
    <div className="mx-auto max-w-[660px] space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-[#E5E5E5] bg-white p-5 sm:p-6">
        <div>
          <h1 className="text-xl font-black text-[#4B4B4B] sm:text-2xl">Arabic Learner Profile</h1>
          <p className="mt-1 text-sm font-bold text-[#777777]">
            Lisan-ul-Quran Track • Daily Goal: {progress.dailyGoalMinutes} min ({progress.dailyXpGoal} XP)
          </p>
        </div>
        <button
          type="button"
          onClick={onResetProgress}
          className="duo-btn duo-btn-ghost !h-10 !px-4 !text-xs"
        >
          <RotateCcw className="h-4 w-4" />
          Reset Progress
        </button>
      </div>

      {/* Preferences Card (handy on mobile/tablet) */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border-2 border-[#E5E5E5] bg-white p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-sm font-black uppercase tracking-wider text-[#4B4B4B]">
            Display Language &amp; Sound
          </h2>
          <p className="text-xs font-semibold text-[#777777]">
            Switch explanations between English, Bilingual (EN+Urdu), or Urdu
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="grid grid-cols-3 gap-1 rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-1">
            {(['en', 'bilingual', 'ur'] as LangMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onChangeLangMode(mode)}
                className={`cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-extrabold transition ${
                  progress.langMode === mode
                    ? 'bg-white text-[#1CB0F6] shadow-xs'
                    : 'text-[#777777]'
                }`}
              >
                {mode === 'en' ? 'EN' : mode === 'bilingual' ? 'EN+UR' : 'اردو'}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onToggleSound}
            className="duo-btn duo-btn-outline !h-10 !px-3 !text-xs"
          >
            {progress.soundMuted ? 'Sound Off' : 'Sound On'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border-2 border-[#E5E5E5] bg-white p-4">
          <Flame className="h-6 w-6 fill-[#FF9600] text-[#FF9600]" />
          <p className="mt-2 text-2xl font-black text-[#4B4B4B]">{progress.streakDays}</p>
          <p className="text-xs font-extrabold text-[#AFAFAF] uppercase">Day Streak</p>
        </div>
        <div className="rounded-2xl border-2 border-[#E5E5E5] bg-white p-4">
          <Trophy className="h-6 w-6 text-[#FFC800]" />
          <p className="mt-2 text-2xl font-black text-[#4B4B4B]">{progress.totalXp}</p>
          <p className="text-xs font-extrabold text-[#AFAFAF] uppercase">Total XP</p>
        </div>
        <div className="rounded-2xl border-2 border-[#E5E5E5] bg-white p-4">
          <Gem className="h-6 w-6 fill-[#1CB0F6] text-[#1CB0F6]" />
          <p className="mt-2 text-2xl font-black text-[#4B4B4B]">{progress.gems}</p>
          <p className="text-xs font-extrabold text-[#AFAFAF] uppercase">Gems</p>
        </div>
        <div className="rounded-2xl border-2 border-[#E5E5E5] bg-white p-4">
          <BookOpen className="h-6 w-6 text-[#58CC02]" />
          <p className="mt-2 text-2xl font-black text-[#4B4B4B]">
            {progress.completedLessonIds.length} / {totalLessonsCount}
          </p>
          <p className="text-xs font-extrabold text-[#AFAFAF] uppercase">Lessons Done</p>
        </div>
      </div>
    </div>
  );
};
