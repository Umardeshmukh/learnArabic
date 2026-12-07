import React, { useEffect, useMemo, useState } from 'react';
import { Check, Flame, Heart, Sparkles, Volume2, X } from 'lucide-react';
import { Exercise, LangMode, LessonNode } from '../types/curriculum';
import { playTone, speakArabic } from '../utils/audio';
import { MascotOwl } from './MascotOwl';

interface LessonPlayerProps {
  lesson: LessonNode;
  unitTitle: string;
  langMode: LangMode;
  hearts: number;
  maxHearts: number;
  soundMuted: boolean;
  onQuit: () => void;
  onLoseHeart: () => void;
  onRecordMistake: (exerciseId: string) => void;
  onCompleteLesson: (stats: { xpEarned: number; accuracyPct: number; perfect: boolean }) => void;
}

type CheckState = 'idle' | 'correct' | 'wrong' | 'skipped';

interface WordChip {
  uid: string;
  word: string;
}

function shuffleDeterministic<T>(items: T[], seedStr: string): T[] {
  const arr = [...items];
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  for (let i = arr.length - 1; i > 0; i--) {
    hash = (hash * 1664525 + 1013904223) >>> 0;
    const j = hash % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export const LessonPlayer: React.FC<LessonPlayerProps> = ({
  lesson,
  unitTitle,
  langMode,
  hearts,
  maxHearts,
  soundMuted,
  onQuit,
  onLoseHeart,
  onRecordMistake,
  onCompleteLesson,
}) => {
  const [queue, setQueue] = useState<Exercise[]>(() => [...lesson.exercises]);
  const [completedCount, setCompletedCount] = useState(0);
  const [totalUnique] = useState(lesson.exercises.length);
  const [firstTryCorrect, setFirstTryCorrect] = useState(0);
  const [seenIds, setSeenIds] = useState<Set<string>>(() => new Set());
  const [sparkBurstKey, setSparkBurstKey] = useState(0);

  // Per-question state
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [selectedChips, setSelectedChips] = useState<WordChip[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [activeLeftPair, setActiveLeftPair] = useState<string | null>(null);
  const [wrongPairFlash, setWrongPairFlash] = useState<string | null>(null);

  const [checkState, setCheckState] = useState<CheckState>('idle');
  const [showHeartModal, setShowHeartModal] = useState(false);
  const [hasShownHeartModal, setHasShownHeartModal] = useState(false);
  const [finished, setFinished] = useState(false);
  const [outOfHearts, setOutOfHearts] = useState(false);

  const currentEx = queue[0] as Exercise | undefined;
  const showUr = langMode !== 'en';
  const showEn = langMode !== 'ur';

  // Build deterministic word bank chips for word_bank exercises
  const bankChips: WordChip[] = useMemo(() => {
    if (!currentEx || currentEx.type !== 'word_bank') return [];
    const raw = [...currentEx.correctSequence, ...currentEx.distractors].map((w, idx) => ({
      uid: `${currentEx.id}-${idx}-${w}`,
      word: w,
    }));
    return shuffleDeterministic(raw, currentEx.id);
  }, [currentEx]);

  // Build shuffled right-column items for match_pairs
  const shuffledRightPairs = useMemo(() => {
    if (!currentEx || currentEx.type !== 'match_pairs') return [];
    return shuffleDeterministic(currentEx.pairs, `${currentEx.id}-right`);
  }, [currentEx]);

  // Reset per-question UI when currentEx changes
  useEffect(() => {
    setSelectedOption('');
    setSelectedChips([]);
    setMatchedPairIds([]);
    setActiveLeftPair(null);
    setWrongPairFlash(null);
    setCheckState('idle');
  }, [currentEx]);

  // Auto-play Arabic audio on listening exercises
  useEffect(() => {
    if (currentEx?.type === 'listen_select') {
      speakArabic(currentEx.audioText, soundMuted);
    }
  }, [currentEx, soundMuted]);

  const progressPct = totalUnique > 0 ? Math.min(100, Math.round((completedCount / totalUnique) * 100)) : 0;

  const isSelectionReady = (() => {
    if (!currentEx) return false;
    if (currentEx.type === 'glyph_sound' || currentEx.type === 'listen_select' || currentEx.type === 'script_pick') {
      return selectedOption !== '';
    }
    if (currentEx.type === 'word_bank') {
      return selectedChips.length > 0;
    }
    if (currentEx.type === 'match_pairs') {
      return matchedPairIds.length === currentEx.pairs.length;
    }
    return false;
  })();

  const expectedAnswerDisplay = (() => {
    if (!currentEx) return '';
    if (currentEx.type === 'glyph_sound') {
      return currentEx.options.find((o) => o.id === currentEx.correctId)?.labelEn ?? '';
    }
    if (currentEx.type === 'listen_select') {
      const opt = currentEx.options.find((o) => o.id === currentEx.correctId);
      return opt ? `${opt.arabicSub ?? ''} (${opt.labelEn})`.trim() : '';
    }
    if (currentEx.type === 'script_pick') {
      return currentEx.options.find((o) => o.id === currentEx.correctId)?.arabic ?? '';
    }
    if (currentEx.type === 'word_bank') {
      return currentEx.correctSequence.join(' ');
    }
    return 'All pairs matched!';
  })();

  const handleCheck = () => {
    if (!currentEx || checkState !== 'idle' || !isSelectionReady) return;

    let isCorrect = false;
    if (currentEx.type === 'glyph_sound' || currentEx.type === 'listen_select' || currentEx.type === 'script_pick') {
      isCorrect = selectedOption === currentEx.correctId;
    } else if (currentEx.type === 'word_bank') {
      const userAnswer = selectedChips.map((c) => c.word).join(' ');
      isCorrect = userAnswer === currentEx.correctSequence.join(' ');
    } else if (currentEx.type === 'match_pairs') {
      isCorrect = matchedPairIds.length === currentEx.pairs.length;
    }

    const isFirstTime = !seenIds.has(currentEx.id);
    if (isFirstTime) {
      setSeenIds((prev) => new Set(prev).add(currentEx.id));
    }

    if (isCorrect) {
      playTone('correct', soundMuted);
      setCheckState('correct');
      setCompletedCount((c) => Math.min(totalUnique, c + 1));
      setSparkBurstKey((k) => k + 1);
      if (isFirstTime) {
        setFirstTryCorrect((n) => n + 1);
      }
    } else {
      playTone('wrong', soundMuted);
      setCheckState('wrong');
      onRecordMistake(currentEx.id);
      onLoseHeart();
      if (!hasShownHeartModal) {
        setHasShownHeartModal(true);
        setShowHeartModal(true);
      }
      if (hearts - 1 <= 0) {
        setOutOfHearts(true);
      }
    }
  };

  const handleSkip = () => {
    if (!currentEx || checkState !== 'idle') return;
    playTone('tap', soundMuted);
    if (!seenIds.has(currentEx.id)) {
      setSeenIds((prev) => new Set(prev).add(currentEx.id));
    }
    setCheckState('skipped');
  };

  const handleContinue = () => {
    if (!currentEx) return;
    playTone('tap', soundMuted);

    if (outOfHearts) {
      onQuit();
      return;
    }

    const rest = queue.slice(1);
    const nextQueue = checkState === 'correct' ? rest : [...rest, currentEx];

    if (nextQueue.length === 0) {
      playTone('complete', soundMuted);
      setFinished(true);
      return;
    }

    setQueue(nextQueue);
  };

  const handleMatchClick = (side: 'left' | 'right', pairId: string) => {
    if (!currentEx || currentEx.type !== 'match_pairs' || checkState !== 'idle') return;
    if (matchedPairIds.includes(pairId)) return;

    if (side === 'left') {
      const pairObj = currentEx.pairs.find((p) => p.id === pairId);
      if (pairObj) speakArabic(pairObj.arabic, soundMuted);
      setActiveLeftPair(pairId);
      return;
    }

    if (!activeLeftPair) return;

    if (activeLeftPair === pairId) {
      playTone('correct', soundMuted);
      const nextMatched = [...matchedPairIds, pairId];
      setMatchedPairIds(nextMatched);
      setActiveLeftPair(null);
      if (nextMatched.length === currentEx.pairs.length) {
        setCheckState('correct');
        setCompletedCount((c) => Math.min(totalUnique, c + 1));
        setSparkBurstKey((k) => k + 1);
        if (!seenIds.has(currentEx.id)) {
          setSeenIds((prev) => new Set(prev).add(currentEx.id));
          setFirstTryCorrect((n) => n + 1);
        }
      }
    } else {
      playTone('wrong', soundMuted);
      setWrongPairFlash(pairId);
      setActiveLeftPair(null);
      window.setTimeout(() => setWrongPairFlash(null), 450);
    }
  };

  // Keyboard shortcuts (1-4 to pick options, Enter to Check/Continue)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (finished || showHeartModal) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        if (checkState === 'idle') {
          if (isSelectionReady) handleCheck();
        } else {
          handleContinue();
        }
        return;
      }
      if (checkState !== 'idle' || !currentEx) return;
      if (
        (currentEx.type === 'glyph_sound' ||
          currentEx.type === 'listen_select' ||
          currentEx.type === 'script_pick') &&
        ['1', '2', '3', '4'].includes(e.key)
      ) {
        const idx = Number(e.key) - 1;
        const opt = currentEx.options[idx];
        if (opt) {
          playTone('tap', soundMuted);
          setSelectedOption(opt.id);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (finished) {
    const accuracyPct = totalUnique > 0 ? Math.round((firstTryCorrect / totalUnique) * 100) : 100;
    const perfect = accuracyPct === 100;
    const totalXpEarned = lesson.xpReward + (perfect ? 5 : 0);

    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-white px-6 py-10 text-center">
        <div className="animate-drawer max-w-[460px] w-full">
          <MascotOwl size={150} mood="celebrate" className="mx-auto animate-float-slow" />
          <h1 className="mt-4 text-3xl font-black text-[#FFC800]">Lesson Complete!</h1>
          <p className="mt-1 text-base font-bold text-[#777777]">
            {unitTitle} • {lesson.titleEn}
          </p>

          <div className="mt-8 grid grid-cols-3 gap-3">
            <div className="rounded-2xl border-2 border-[#FFC800] bg-[#FFF5D3] p-4">
              <p className="text-[11px] font-black tracking-wider text-[#CD7900] uppercase">Total XP</p>
              <p className="mt-1 flex items-center justify-center gap-1 text-2xl font-black text-[#CD7900]">
                <Sparkles className="h-5 w-5" />+{totalXpEarned}
              </p>
            </div>
            <div className="rounded-2xl border-2 border-[#58CC02] bg-[#D7FFB8] p-4">
              <p className="text-[11px] font-black tracking-wider text-[#58A700] uppercase">Accuracy</p>
              <p className="mt-1 text-2xl font-black text-[#58A700]">{accuracyPct}%</p>
            </div>
            <div className="rounded-2xl border-2 border-[#FF9600] bg-[#FFF4E5] p-4">
              <p className="text-[11px] font-black tracking-wider text-[#FF9600] uppercase">Streak</p>
              <p className="mt-1 flex items-center justify-center gap-1 text-2xl font-black text-[#FF9600]">
                <Flame className="h-5 w-5 fill-[#FF9600]" />
                Active
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onCompleteLesson({ xpEarned: totalXpEarned, accuracyPct, perfect })
            }
            className="duo-btn mt-8 w-full"
          >
            Continue
          </button>
        </div>
      </div>
    );
  }

  if (!currentEx) return null;

  return (
    <div className="flex min-h-screen flex-col bg-white">
      {/* Top Progress & Hearts Bar (mirrors /lesson) */}
      <header className="mx-auto flex w-full max-w-[1000px] items-center gap-3 px-4 pt-4 pb-2 sm:gap-4 sm:px-6 sm:pt-7 sm:pb-4">
        <button
          type="button"
          onClick={onQuit}
          aria-label="Quit lesson"
          className="cursor-pointer rounded-xl p-2 text-[#AFAFAF] transition hover:bg-[#F7F7F7] hover:text-[#4B4B4B]"
        >
          <X className="h-6 w-6" />
        </button>

        <div className="relative h-4 flex-1 rounded-full bg-[#E5E5E5]">
          <div className="duo-progress-fill h-full" style={{ width: `${Math.max(8, progressPct)}%` }}>
            {/* Lottie-inspired golden particle spark burst at progress tip */}
            {sparkBurstKey > 0 && (
              <div key={sparkBurstKey} className="pointer-events-none absolute -right-1 top-1/2">
                {[
                  { tx: '12px', ty: '-18px' },
                  { tx: '22px', ty: '0px' },
                  { tx: '10px', ty: '18px' },
                  { tx: '-8px', ty: '-16px' },
                ].map((pt, idx) => (
                  <span
                    key={idx}
                    className="absolute h-2.5 w-2.5 rounded-full bg-[#FFC800]"
                    style={
                      {
                        '--tx': pt.tx,
                        '--ty': pt.ty,
                        animation: 'sparkPop 0.55s ease-out forwards',
                      } as React.CSSProperties
                    }
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 font-black text-[#FF4B4B]">
          <Heart className="h-6 w-6 fill-[#FF4B4B]" />
          <span className="text-base">{hearts}</span>
        </div>
      </header>

      {/* Center Stage */}
      <main className="mx-auto flex w-full max-w-[700px] flex-1 flex-col justify-center px-4 py-4 sm:px-6 sm:py-6">
        <div className="mb-5 sm:mb-7">
          {showEn && (
            <h1 className="text-xl font-black text-[#4B4B4B] sm:text-[28px]">
              {currentEx.promptEn}
            </h1>
          )}
          {showUr && (
            <p
              dir="rtl"
              lang="ur"
              className="urdu-text mt-1 text-base font-bold text-[#58A700] sm:text-lg"
            >
              {currentEx.promptUr}
            </p>
          )}
        </div>

        {/* 1. Glyph / Word -> Sound / Grammar Choice */}
        {currentEx.type === 'glyph_sound' && (
          <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-[240px_1fr] sm:gap-6">
            <div className="relative flex min-h-[140px] flex-col items-center justify-center rounded-2xl border-2 border-[#E5E5E5] bg-white p-4 shadow-[0_3px_0_#E5E5E5] sm:min-h-[200px] sm:p-6">
              <button
                type="button"
                onClick={() => speakArabic(currentEx.audioText ?? currentEx.arabicDisplay, soundMuted)}
                aria-label="Play Arabic audio"
                className="duo-btn duo-btn-blue absolute top-3 right-3 !h-10 !w-10 !rounded-xl !p-0"
              >
                <Volume2 className="h-5 w-5" />
              </button>
              <span
                dir="rtl"
                lang="ar"
                className="quran-text mt-4 text-center text-4xl leading-relaxed font-bold text-[#4B4B4B] sm:text-5xl"
              >
                {currentEx.arabicDisplay}
              </span>
              {currentEx.transliteration && checkState !== 'idle' && (
                <span className="mt-2 text-xs font-bold text-[#AFAFAF]">
                  {currentEx.transliteration}
                </span>
              )}
            </div>

            <div className="flex flex-col gap-3" role="radiogroup">
              {currentEx.options.map((opt, idx) => {
                const isSelected = selectedOption === opt.id;
                const stateAttr =
                  checkState === 'correct' && isSelected
                    ? 'correct'
                    : checkState === 'wrong' && isSelected
                      ? 'wrong'
                      : undefined;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={checkState !== 'idle'}
                    data-selected={isSelected}
                    data-state={stateAttr}
                    onClick={() => {
                      playTone('tap', soundMuted);
                      setSelectedOption(opt.id);
                    }}
                    className="duo-choice-card flex items-center gap-4 px-4 py-3.5 text-left"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-[#E5E5E5] text-xs font-extrabold text-[#AFAFAF]">
                      {idx + 1}
                    </span>
                    <span className="flex-1 text-center text-base font-extrabold">
                      {opt.labelEn}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 2. Audio Listening Choice (What do you hear?) */}
        {currentEx.type === 'listen_select' && (
          <div className="grid grid-cols-1 items-center gap-5 sm:grid-cols-[160px_1fr] sm:gap-6">
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => speakArabic(currentEx.audioText, soundMuted)}
                aria-label="Play listening prompt"
                className="duo-btn duo-btn-blue !h-[100px] !w-[100px] !rounded-3xl sm:!h-[136px] sm:!w-[136px]"
              >
                <Volume2 className="h-10 w-10 sm:h-14 sm:w-14" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-3" role="radiogroup">
              {currentEx.options.map((opt, idx) => {
                const isSelected = selectedOption === opt.id;
                const stateAttr =
                  checkState === 'correct' && isSelected
                    ? 'correct'
                    : checkState === 'wrong' && isSelected
                      ? 'wrong'
                      : undefined;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={checkState !== 'idle'}
                    data-selected={isSelected}
                    data-state={stateAttr}
                    onClick={() => {
                      playTone('tap', soundMuted);
                      setSelectedOption(opt.id);
                    }}
                    className="duo-choice-card flex items-center gap-3 px-4 py-4 text-left"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-[#E5E5E5] text-xs font-extrabold text-[#AFAFAF]">
                      {idx + 1}
                    </span>
                    <div className="flex flex-1 flex-col items-center">
                      <span className="text-base font-extrabold">{opt.labelEn}</span>
                      {opt.arabicSub && checkState !== 'idle' && (
                        <span dir="rtl" lang="ar" className="arabic-text text-sm text-[#777777]">
                          {opt.arabicSub}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 3. Select Correct Arabic Script Card Grid */}
        {currentEx.type === 'script_pick' && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4" role="radiogroup">
            {currentEx.options.map((opt, idx) => {
              const isSelected = selectedOption === opt.id;
              const stateAttr =
                checkState === 'correct' && isSelected
                  ? 'correct'
                  : checkState === 'wrong' && isSelected
                    ? 'wrong'
                    : undefined;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={checkState !== 'idle'}
                  data-selected={isSelected}
                  data-state={stateAttr}
                  onClick={() => {
                    playTone('tap', soundMuted);
                    speakArabic(opt.arabic, soundMuted);
                    setSelectedOption(opt.id);
                  }}
                  className="duo-choice-card flex min-h-[120px] flex-col items-center justify-between p-3 sm:min-h-[168px] sm:p-4"
                >
                  <span
                    dir="rtl"
                    lang="ar"
                    className="quran-text my-auto text-center text-2xl font-bold sm:text-3xl"
                  >
                    {opt.arabic}
                  </span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg border-2 border-[#E5E5E5] text-xs font-extrabold text-[#AFAFAF]">
                    {idx + 1}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* 4. Word Bank Sentence / Phrase Builder */}
        {currentEx.type === 'word_bank' && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <MascotOwl size={72} mood="happy" className="shrink-0" />
              <div className="rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-5 py-3">
                <p
                  dir={currentEx.sourceDir}
                  className="text-lg font-extrabold text-[#4B4B4B]"
                >
                  {currentEx.sourceText}
                </p>
              </div>
            </div>

            {/* Answer Tray */}
            <div
              dir={currentEx.bankDir}
              className="flex min-h-[76px] flex-wrap items-center gap-2.5 rounded-2xl border-y-2 border-[#E5E5E5] bg-white px-3 py-3"
            >
              {selectedChips.length === 0 ? (
                <span className="text-sm font-bold text-[#AFAFAF]">
                  Tap word tiles below in order...
                </span>
              ) : (
                selectedChips.map((chip) => (
                  <button
                    key={chip.uid}
                    type="button"
                    disabled={checkState !== 'idle'}
                    onClick={() => {
                      playTone('tap', soundMuted);
                      setSelectedChips((prev) => prev.filter((c) => c.uid !== chip.uid));
                    }}
                    className="duo-choice-card px-4 py-2 text-lg font-bold"
                  >
                    <span dir={currentEx.bankDir} lang={currentEx.bankDir === 'rtl' ? 'ar' : 'en'} className="quran-text">
                      {chip.word}
                    </span>
                  </button>
                ))
              )}
            </div>

            {/* Word Pool */}
            <div dir={currentEx.bankDir} className="flex flex-wrap justify-center gap-3 pt-2">
              {bankChips.map((chip) => {
                const used = selectedChips.some((c) => c.uid === chip.uid);
                return (
                  <button
                    key={chip.uid}
                    type="button"
                    disabled={used || checkState !== 'idle'}
                    onClick={() => {
                      playTone('tap', soundMuted);
                      speakArabic(chip.word, soundMuted);
                      setSelectedChips((prev) => [...prev, chip]);
                    }}
                    className={`rounded-2xl border-2 px-4 py-2.5 text-lg font-bold transition ${
                      used
                        ? 'border-[#E5E5E5] bg-[#E5E5E5] text-transparent shadow-none'
                        : 'duo-choice-card text-[#4B4B4B]'
                    }`}
                  >
                    <span dir={currentEx.bankDir} lang={currentEx.bankDir === 'rtl' ? 'ar' : 'en'} className="quran-text">
                      {chip.word}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 5. Interactive Match Pairs */}
        {currentEx.type === 'match_pairs' && (
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
            <div className="flex flex-col gap-2.5 sm:gap-3">
              {currentEx.pairs.map((p) => {
                const matched = matchedPairIds.includes(p.id);
                const selected = activeLeftPair === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={matched}
                    data-selected={selected}
                    data-state={matched ? 'correct' : undefined}
                    onClick={() => handleMatchClick('left', p.id)}
                    className={`duo-choice-card flex min-h-[58px] items-center justify-center px-2 py-2 text-center sm:min-h-[64px] sm:px-3 ${
                      matched ? 'opacity-50' : ''
                    }`}
                  >
                    <span dir="rtl" lang="ar" className="quran-text text-base font-bold sm:text-xl">
                      {p.arabic}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-2.5 sm:gap-3">
              {shuffledRightPairs.map((p) => {
                const matched = matchedPairIds.includes(p.id);
                const isWrong = wrongPairFlash === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={matched}
                    data-state={matched ? 'correct' : isWrong ? 'wrong' : undefined}
                    onClick={() => handleMatchClick('right', p.id)}
                    className={`duo-choice-card flex min-h-[58px] items-center justify-center px-2 py-2 text-center text-xs font-extrabold sm:min-h-[64px] sm:px-3 sm:text-sm ${
                      matched ? 'opacity-50' : ''
                    } ${isWrong ? 'animate-shake' : ''}`}
                  >
                    {p.meaningEn}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* Bottom Action Bar or Graded Feedback Drawer */}
      <footer
        className={`border-t-2 transition-colors ${
          checkState === 'correct'
            ? 'border-[#B8F28B] bg-[#D7FFB8]'
            : checkState === 'wrong' || checkState === 'skipped'
              ? 'border-[#FFC1C1] bg-[#FFDFE0]'
              : 'border-[#E5E5E5] bg-white'
        }`}
      >
        <div className="mx-auto flex min-h-[92px] max-w-[1000px] flex-col justify-between gap-3 px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:min-h-[124px] sm:flex-row sm:items-center sm:gap-4 sm:px-6 sm:py-5">
          {checkState === 'idle' ? (
            <div className="flex w-full items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleSkip}
                className="duo-btn duo-btn-ghost flex-1 sm:flex-none sm:min-w-[140px]"
              >
                {currentEx.type === 'listen_select' ? "Can't listen now" : 'Skip'}
              </button>
              <button
                type="button"
                disabled={!isSelectionReady}
                onClick={handleCheck}
                className="duo-btn flex-1 sm:flex-none sm:min-w-[160px]"
              >
                Check
              </button>
            </div>
          ) : checkState === 'correct' ? (
            <>
              <div className="animate-drawer flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-[#58CC02] shadow-xs">
                  <Check className="h-8 w-8" strokeWidth={3.5} />
                </div>
                <div>
                  <h2 className="text-xl font-black text-[#58A700]">Nicely done!</h2>
                  <p className="mt-0.5 text-sm font-bold text-[#58A700]">
                    {langMode === 'ur' ? currentEx.explanationUr : currentEx.explanationEn}
                  </p>
                  {langMode === 'bilingual' && (
                    <p dir="rtl" lang="ur" className="urdu-text text-xs text-[#468400]">
                      {currentEx.explanationUr}
                    </p>
                  )}
                </div>
              </div>
              <button type="button" onClick={handleContinue} className="duo-btn min-w-[160px]">
                Continue
              </button>
            </>
          ) : (
            <>
              <div className="animate-drawer flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-[#EA2B2B] shadow-xs">
                  <X className="h-8 w-8" strokeWidth={3.5} />
                </div>
                <div>
                  <h2 className="text-lg font-black text-[#EA2B2B]">
                    {checkState === 'skipped' ? 'Correct solution:' : 'Not quite — Correct solution:'}
                  </h2>
                  <p
                    dir={/[\u0600-\u06FF]/.test(expectedAnswerDisplay) ? 'rtl' : 'ltr'}
                    className="quran-text mt-0.5 text-lg font-black text-[#EA2B2B]"
                  >
                    {expectedAnswerDisplay}
                  </p>
                  <p className="mt-0.5 text-xs font-bold text-[#EA2B2B]/90">
                    {langMode === 'ur' ? currentEx.explanationUr : currentEx.explanationEn}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleContinue}
                className="duo-btn duo-btn-red min-w-[160px]"
              >
                {outOfHearts ? 'Exit & Refill' : 'Continue'}
              </button>
            </>
          )}
        </div>
      </footer>

      {/* Duolingo-style First Mistake Spotlight Modal */}
      {showHeartModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="animate-drawer w-full max-w-[380px] rounded-3xl bg-white p-7 text-center shadow-2xl">
            <div className="mb-4 flex justify-center gap-2">
              {Array.from({ length: maxHearts }).map((_, idx) => (
                <Heart
                  key={idx}
                  className={`h-7 w-7 ${
                    idx < hearts
                      ? 'fill-[#FF4B4B] text-[#FF4B4B]'
                      : 'fill-[#E5E5E5] text-[#E5E5E5]'
                  }`}
                />
              ))}
            </div>
            <h2 className="text-xl font-black text-[#4B4B4B]">Each mistake costs 1 heart!</h2>
            <p className="mt-2 text-sm font-semibold text-[#777777]">
              Stay sharp and focused to keep your hearts. Skipped items re-appear at the end so you
              master every rule.
            </p>
            <button
              type="button"
              onClick={() => setShowHeartModal(false)}
              className="duo-btn duo-btn-blue mt-6 w-full"
            >
              Keep going
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
