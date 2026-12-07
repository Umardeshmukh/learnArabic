import React, { useState } from 'react';
import { ArrowLeft, BookOpen, Compass, Flame, GraduationCap, MessageSquare, Sparkles } from 'lucide-react';
import { LangMode } from '../types/curriculum';
import { MascotOwl, SpeechBubble } from './MascotOwl';
import { playTone } from '../utils/audio';

interface OnboardingFlowProps {
  langMode: LangMode;
  soundMuted: boolean;
  onBackToHome: () => void;
  onComplete: (opts: {
    reason: string;
    proficiency: string;
    dailyGoalMinutes: number;
    startMode: 'scratch' | 'path';
  }) => void;
}

type StepKey = 'intro1' | 'intro2' | 'reason' | 'proficiency' | 'overview' | 'goal' | 'startPoint';

const REASONS = [
  { id: 'quran', label: 'Understand the Quran directly', labelUr: 'قرآنِ مجید براہِ راست سمجھنا', icon: BookOpen },
  { id: 'study', label: 'Support my Arabic / Lisan-ul-Quran study', labelUr: 'لسان القرآن کے مطالعے میں مدد', icon: GraduationCap },
  { id: 'salah', label: 'Connect deeply with Salah & Duas', labelUr: 'نماز اور دعاؤں کا مفہوم سمجھنا', icon: Sparkles },
  { id: 'grammar', label: 'Master Arabic grammar (Nahw & Sarf)', labelUr: 'عربی گرامر (نحو و صرف) پر عبور', icon: MessageSquare },
];

const PROFICIENCY = [
  { id: 'new', label: 'I’m new to Quranic Arabic grammar', labelUr: 'میں عربی گرامر میں نیا ہوں', bars: 1 },
  { id: 'alphabet', label: 'I can read Arabic script & Harakat', labelUr: 'میں عربی پڑھ سکتا ہوں مگر گرامر نہیں آتی', bars: 2 },
  { id: 'ism', label: 'I know basic nouns (Ism, Gender, Number)', labelUr: 'اسم کے بنیادی قواعد سے واقف ہوں', bars: 3 },
  { id: 'verbs', label: 'I know phrases & want Verbs / Sarf', labelUr: 'مرکبات جانتا ہوں، فعل اور صرف سیکھنا چاہتا ہوں', bars: 4 },
];

const GOALS = [
  { minutes: 5, tag: 'Casual', xp: 20 },
  { minutes: 10, tag: 'Regular', xp: 50 },
  { minutes: 15, tag: 'Serious', xp: 75 },
  { minutes: 20, tag: 'Intense', xp: 100 },
];

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  langMode,
  soundMuted,
  onBackToHome,
  onComplete,
}) => {
  const [step, setStep] = useState<StepKey>('intro1');
  const [reason, setReason] = useState<string>('');
  const [proficiency, setProficiency] = useState<string>('');
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState<number>(10);
  const [startMode, setStartMode] = useState<'scratch' | 'path' | ''>('');

  const showUr = langMode !== 'en';

  const order: StepKey[] = ['intro1', 'intro2', 'reason', 'proficiency', 'overview', 'goal', 'startPoint'];
  const stepIdx = order.indexOf(step);
  const progressPct = Math.round(((stepIdx + 1) / order.length) * 100);

  const canContinue =
    step === 'intro1' ||
    step === 'intro2' ||
    step === 'overview' ||
    (step === 'reason' && reason !== '') ||
    (step === 'proficiency' && proficiency !== '') ||
    (step === 'goal' && dailyGoalMinutes > 0) ||
    (step === 'startPoint' && startMode !== '');

  const handleBack = () => {
    playTone('tap', soundMuted);
    if (stepIdx <= 0) {
      onBackToHome();
    } else {
      setStep(order[stepIdx - 1]);
    }
  };

  const handleContinue = () => {
    playTone('tap', soundMuted);
    if (stepIdx < order.length - 1) {
      setStep(order[stepIdx + 1]);
    } else if (startMode) {
      onComplete({
        reason: reason || 'quran',
        proficiency: proficiency || 'new',
        dailyGoalMinutes,
        startMode,
      });
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-white">
      {/* Top Progress Header (mirrors /welcome) */}
      <header className="mx-auto flex w-full max-w-[1000px] items-center gap-3 px-4 pt-4 pb-2 sm:gap-4 sm:px-6 sm:pt-8 sm:pb-4">
        <button
          type="button"
          onClick={handleBack}
          aria-label="Go back"
          className="cursor-pointer rounded-xl p-2 text-[#AFAFAF] transition hover:bg-[#F7F7F7] hover:text-[#4B4B4B]"
        >
          <ArrowLeft className="h-6 w-6" />
        </button>

        {step !== 'intro1' && step !== 'intro2' && (
          <div className="h-4 flex-1 overflow-hidden rounded-full bg-[#E5E5E5]">
            <div className="duo-progress-fill h-full" style={{ width: `${progressPct}%` }} />
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-[740px] flex-1 flex-col items-center justify-center px-4 py-4 sm:px-6 sm:py-6">
        {step === 'intro1' && (
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 rounded-2xl border-2 border-[#E5E5E5] bg-white px-6 py-3 shadow-[0_2px_0_#E5E5E5]">
              <p className="text-lg font-extrabold text-[#4B4B4B]">Hi there! I’m Qari Owl!</p>
              {showUr && (
                <p dir="rtl" lang="ur" className="urdu-text text-sm font-bold text-[#58A700]">
                  السلام علیکم! لسان القرآن میں خوش آمدید
                </p>
              )}
            </div>
            <MascotOwl size={160} mood="happy" className="animate-float-slow" />
          </div>
        )}

        {step === 'intro2' && (
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 rounded-2xl border-2 border-[#E5E5E5] bg-white px-6 py-3 shadow-[0_2px_0_#E5E5E5]">
              <p className="text-lg font-extrabold text-[#4B4B4B]">
                Let’s personalize your Lisan-ul-Quran journey!
              </p>
            </div>
            <MascotOwl size={160} mood="excited" className="animate-float-slow" />
          </div>
        )}

        {step === 'reason' && (
          <div className="w-full">
            <div className="mb-8 flex items-center gap-4">
              <MascotOwl size={92} mood="clipboard" className="shrink-0" />
              <SpeechBubble
                text="Why are you learning Quranic Arabic?"
                subText={showUr ? 'آپ عربی زبان کیوں سیکھنا چاہتے ہیں؟' : undefined}
              />
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2" role="radiogroup">
              {REASONS.map((item) => {
                const Icon = item.icon;
                const selected = reason === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    data-selected={selected}
                    onClick={() => {
                      playTone('tap', soundMuted);
                      setReason(item.id);
                    }}
                    className="duo-choice-card flex items-center gap-3.5 p-4 text-left"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DDF4FF] text-[#1CB0F6]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[15px] font-extrabold">{item.label}</p>
                      {showUr && (
                        <p dir="rtl" lang="ur" className="urdu-text text-xs text-[#777777]">
                          {item.labelUr}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 'proficiency' && (
          <div className="w-full max-w-[580px]">
            <div className="mb-8 flex items-center gap-4">
              <MascotOwl size={92} mood="clipboard" className="shrink-0" />
              <SpeechBubble
                text="How much Arabic grammar do you know?"
                subText={showUr ? 'آپ عربی قواعد کے بارے میں کتنا جانتے ہیں؟' : undefined}
              />
            </div>

            <div className="flex flex-col gap-3" role="radiogroup">
              {PROFICIENCY.map((item) => {
                const selected = proficiency === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    data-selected={selected}
                    onClick={() => {
                      playTone('tap', soundMuted);
                      setProficiency(item.id);
                    }}
                    className="duo-choice-card flex items-center gap-4 p-4 text-left"
                  >
                    <div className="flex items-end gap-1" aria-hidden="true">
                      {[1, 2, 3, 4].map((b) => (
                        <span
                          key={b}
                          className={`w-1.5 rounded-full ${
                            b <= item.bars ? 'bg-[#1CB0F6]' : 'bg-[#D2E4E8]'
                          }`}
                          style={{ height: `${8 + b * 4}px` }}
                        />
                      ))}
                    </div>
                    <div>
                      <p className="text-[15px] font-extrabold">{item.label}</p>
                      {showUr && (
                        <p dir="rtl" lang="ur" className="urdu-text text-xs text-[#777777]">
                          {item.labelUr}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 'overview' && (
          <div className="w-full max-w-[560px]">
            <div className="mb-8 flex items-center gap-4">
              <MascotOwl size={92} mood="excited" className="shrink-0" />
              <SpeechBubble text="Here’s what you’ll achieve with Lisan-ul-Quran!" />
            </div>

            <div className="divide-y-2 divide-[#E5E5E5] rounded-2xl border-2 border-[#E5E5E5] bg-white">
              <div className="flex items-start gap-4 p-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F3E8FF] text-[#9069CD]">
                  <BookOpen className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#4B4B4B]">
                    Understand Quranic Ayahs directly
                  </h3>
                  <p className="text-sm font-semibold text-[#777777]">
                    Identify Ism Status (Rafa‘, Nasb, Jarr), Pronouns &amp; Murakkabat naturally.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4 p-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#DDF4FF] text-[#1CB0F6]">
                  <Sparkles className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#4B4B4B]">
                    Decode 99% of Arabic Words via Roots
                  </h3>
                  <p className="text-sm font-semibold text-[#777777]">
                    Master 3-letter roots (مادہ) and the 8 Derived Verb Forms (ثلاثی مزید فیہ).
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4 p-5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF5D3] text-[#FF9600]">
                  <Flame className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#4B4B4B]">
                    Build a joyful 5-minute daily habit
                  </h3>
                  <p className="text-sm font-semibold text-[#777777]">
                    Streaks, hearts, audio drills, and interactive Guidebooks.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 'goal' && (
          <div className="w-full max-w-[520px]">
            <div className="mb-8 flex items-center gap-4">
              <MascotOwl size={92} mood="happy" className="shrink-0" />
              <SpeechBubble
                text="What’s your daily learning goal?"
                subText={showUr ? 'آپ روزانہ کتنا وقت دینا چاہتے ہیں؟' : undefined}
              />
            </div>

            <div className="flex flex-col gap-3" role="radiogroup">
              {GOALS.map((g) => {
                const selected = dailyGoalMinutes === g.minutes;
                return (
                  <button
                    key={g.minutes}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    data-selected={selected}
                    onClick={() => {
                      playTone('tap', soundMuted);
                      setDailyGoalMinutes(g.minutes);
                    }}
                    className="duo-choice-card flex items-center justify-between px-5 py-4"
                  >
                    <span className="text-base font-extrabold">{g.minutes} min / day</span>
                    <span className="text-sm font-bold text-[#777777]">{g.tag}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 'startPoint' && (
          <div className="w-full max-w-[540px]">
            <div className="mb-8 flex items-center gap-4">
              <MascotOwl size={92} mood="clipboard" className="shrink-0" />
              <SpeechBubble text="Now let’s pick where to begin!" />
            </div>

            <div className="flex flex-col gap-4" role="radiogroup">
              <button
                type="button"
                role="radio"
                aria-checked={startMode === 'scratch'}
                data-selected={startMode === 'scratch'}
                onClick={() => {
                  playTone('tap', soundMuted);
                  setStartMode('scratch');
                }}
                className="duo-choice-card flex items-center gap-4 p-5 text-left"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FFC800] text-lg font-black text-[#4B4B4B]">
                  1
                </div>
                <div>
                  <p className="text-base font-extrabold">Start with Unit 1 Lesson</p>
                  <p className="text-sm font-semibold text-[#777777]">
                    Jump right into Arabic Letters, Harakat &amp; Kalima (Page 11)
                  </p>
                </div>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={startMode === 'path'}
                data-selected={startMode === 'path'}
                onClick={() => {
                  playTone('tap', soundMuted);
                  setStartMode('path');
                }}
                className="duo-choice-card flex items-center gap-4 p-5 text-left"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#1CB0F6] text-white">
                  <Compass className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-base font-extrabold">Browse the Full 16-Unit Path</p>
                  <p className="text-sm font-semibold text-[#777777]">
                    Jump to any chapter — Ism, Murakkabat, Past/Present Verbs, or Derived Forms
                  </p>
                </div>
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Bottom Fixed Bar (mirrors Duolingo's footer) */}
      <footer className="border-t-2 border-[#E5E5E5] bg-white">
        <div className="mx-auto flex h-[84px] max-w-[1000px] items-center justify-end px-4 sm:h-[110px] sm:px-6">
          <button
            type="button"
            disabled={!canContinue}
            onClick={handleContinue}
            className="duo-btn w-full sm:w-auto sm:min-w-[150px]"
          >
            Continue
          </button>
        </div>
      </footer>
    </div>
  );
};
