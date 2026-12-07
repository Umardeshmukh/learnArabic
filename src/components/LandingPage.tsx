import React, { useEffect, useState } from 'react';
import { BookOpen, Flame, Globe2, GraduationCap, Sparkles, Volume2, ChevronLeft, ChevronRight } from 'lucide-react';
import { LangMode } from '../types/curriculum';
import { MascotOwl } from './MascotOwl';

interface LandingPageProps {
  langMode: LangMode;
  onChangeLangMode: (mode: LangMode) => void;
  onGetStarted: () => void;
  onContinueToPath: () => void;
  hasExistingProgress: boolean;
}

const SYLLABUS_TOPICS = [
  { label: 'ALPHABET & HARAKAT', ar: 'أ ب ت', color: '#58CC02' },
  { label: 'ISM 4 PROPERTIES', ar: 'إِعْرَاب', color: '#CE82FF' },
  { label: 'GENDER & NUMBER', ar: 'مُثَنّٰى', color: '#FF9600' },
  { label: 'IDĀFAH & PHRASES', ar: 'مُرَكَّب', color: '#1CB0F6' },
  { label: 'NOMINAL SENTENCES', ar: 'جُمْلَة اسْمِيَّة', color: '#00CD9C' },
  { label: 'ROOT & WAZAN', ar: 'ف ع ل', color: '#FF4B4B' },
  { label: 'PAST & PRESENT VERBS', ar: 'مَاضِي وَمُضَارِع', color: '#FFC800' },
  { label: 'DERIVED FORMS (8)', ar: 'مَزِيْد فِيْهِ', color: '#CE82FF' },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  langMode,
  onChangeLangMode,
  onGetStarted,
  onContinueToPath,
  hasExistingProgress,
}) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 360);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const showUr = langMode !== 'en';

  return (
    <div className="min-h-screen bg-white text-[#4B4B4B]">
      {/* Sticky Header — mirrors Duolingo's dynamic scroll transition */}
      <header
        className={`fixed top-0 right-0 left-0 z-40 transition-all duration-200 ${
          scrolled ? 'border-b-2 border-[#E5E5E5] bg-white/95 backdrop-blur' : 'bg-white'
        }`}
      >
        <div className="mx-auto flex h-[64px] max-w-[1040px] items-center justify-between gap-2 px-4 sm:h-[70px] sm:px-6">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex shrink-0 cursor-pointer items-center gap-2"
          >
            <MascotOwl size={34} mood="happy" />
            <span className="text-xl font-black tracking-tight text-[#58CC02] sm:text-[26px]">
              lisanul quran
            </span>
          </button>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-0.5 rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-0.5 sm:gap-1 sm:p-1">
              {(['en', 'bilingual', 'ur'] as LangMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onChangeLangMode(mode)}
                  className={`cursor-pointer rounded-lg px-2 py-1 text-[11px] font-extrabold uppercase tracking-wider transition sm:px-2.5 sm:text-xs ${
                    langMode === mode
                      ? 'bg-white text-[#1CB0F6] shadow-xs'
                      : 'text-[#777777] hover:text-[#4B4B4B]'
                  }`}
                >
                  {mode === 'en' ? 'EN' : mode === 'bilingual' ? 'EN + اردو' : 'اردو'}
                </button>
              ))}
            </div>

            {scrolled && (
              <button
                type="button"
                onClick={onGetStarted}
                className="duo-btn hidden !h-10 !px-5 !text-xs sm:inline-flex"
              >
                Get started
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="flex min-h-[calc(100vh-76px)] flex-col justify-center pt-[64px] sm:pt-[70px]">
        <div className="mx-auto grid w-full max-w-[1020px] grid-cols-1 items-center gap-6 px-4 py-8 sm:gap-10 sm:px-6 sm:py-12 md:grid-cols-2">
          {/* Left Animated Illustration Cluster */}
          <div className="relative mx-auto flex h-[280px] w-full max-w-[340px] items-center justify-center sm:h-[340px] sm:max-w-[420px]">
            <div className="animate-float-tilt relative flex h-[195px] w-[220px] flex-col items-center justify-center rounded-3xl border-4 border-[#58CC02] bg-[#F4FFE8] p-4 shadow-[0_10px_0_#58A700] sm:h-[230px] sm:w-[260px] sm:p-5">
              <div className="mb-3 h-3 w-24 rounded-full bg-[#E5E5E5] sm:w-28">
                <div className="h-full w-2/3 rounded-full bg-[#58CC02]" />
              </div>
              <p dir="rtl" lang="ar" className="quran-text text-4xl font-bold text-[#4B4B4B] sm:text-5xl">
                بِسْمِ اللهِ
              </p>
              <p className="mt-2 text-xs font-extrabold uppercase tracking-wider text-[#58A700]">
                Quranic Arabic
              </p>
            </div>

            {/* Floating Mascot & Badges */}
            <div className="animate-float-slow absolute right-0 bottom-0 origin-bottom-right scale-75 sm:-right-1 sm:bottom-2 sm:scale-100">
              <MascotOwl size={130} mood="excited" />
            </div>

            <div className="animate-float-slow absolute top-2 left-1 flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#84D8FF] bg-[#DDF4FF] shadow-[0_4px_0_#84D8FF] sm:top-3 sm:left-2 sm:h-14 sm:w-14">
              <span dir="rtl" lang="ar" className="arabic-text text-xl font-bold text-[#1899D6] sm:text-2xl">
                ض
              </span>
            </div>

            <div className="animate-float-tilt absolute bottom-4 left-1 flex items-center gap-1.5 rounded-2xl border-2 border-[#FFC800] bg-[#FFF5D3] px-2.5 py-1.5 shadow-[0_4px_0_#CD7900] sm:bottom-6 sm:left-4 sm:px-3 sm:py-2">
              <Flame className="h-4 w-4 fill-[#FF9600] text-[#FF9600] sm:h-5 sm:w-5" />
              <span className="text-xs font-black text-[#CD7900] sm:text-sm">16 Units</span>
            </div>

            <div className="animate-float-slow absolute top-2 right-2 flex items-center gap-1.5 rounded-2xl border-2 border-[#CE82FF] bg-[#F7ECFF] px-2.5 py-1 shadow-[0_4px_0_#9069CD] sm:right-6 sm:px-3 sm:py-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[#9069CD] sm:h-4 sm:w-4" />
              <span className="text-[11px] font-black text-[#9069CD] sm:text-xs">258 Pages</span>
            </div>
          </div>

          {/* Right Hero CTA Column */}
          <div className="mx-auto flex w-full max-w-[380px] flex-col items-center text-center">
            <h1 className="text-[28px] leading-[1.2] font-extrabold text-[#4B4B4B] sm:text-[32px]">
              The most fun way to learn Quranic Arabic!
            </h1>
            {showUr && (
              <p dir="rtl" lang="ur" className="urdu-text mt-2 text-lg font-bold text-[#58A700]">
                لسان القرآن کے بنیادی قواعد سے عربی سیکھنے کا دلچسپ اور آسان طریقہ
              </p>
            )}
            <p className="mt-3 text-sm font-bold text-[#777777]">
              Structured directly from <span className="text-[#4B4B4B]">Lisan-ul-Quran</span> by Aamir Sohail — Alphabet, Grammar &amp; Quranic Verbs.
            </p>

            <div className="mt-7 flex w-full max-w-[330px] flex-col gap-3">
              <button type="button" onClick={onGetStarted} className="duo-btn w-full">
                Get started
              </button>
              <button
                type="button"
                onClick={onContinueToPath}
                className="duo-btn duo-btn-outline w-full"
              >
                {hasExistingProgress ? 'Continue my Arabic path' : 'Explore learning path'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Syllabus Strip (mirrors Duolingo's language bar) */}
      <div className="border-y-2 border-[#E5E5E5] bg-white">
        <div className="mx-auto flex max-w-[1040px] items-center gap-3 overflow-x-auto px-4 py-4">
          <ChevronLeft className="hidden h-5 w-5 shrink-0 text-[#AFAFAF] md:block" />
          <div className="flex flex-1 items-center justify-between gap-4">
            {SYLLABUS_TOPICS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={onContinueToPath}
                className="flex shrink-0 cursor-pointer items-center gap-2 rounded-xl px-2.5 py-1.5 transition hover:bg-[#F7F7F7]"
              >
                <span
                  dir="rtl"
                  lang="ar"
                  className="arabic-text flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-xs font-bold text-white"
                  style={{ backgroundColor: item.color }}
                >
                  {item.ar}
                </span>
                <span className="text-xs font-extrabold tracking-wider text-[#777777]">
                  {item.label}
                </span>
              </button>
            ))}
          </div>
          <ChevronRight className="hidden h-5 w-5 shrink-0 text-[#AFAFAF] md:block" />
        </div>
      </div>

      {/* Alternating Value Props Sections */}
      <section className="mx-auto max-w-[1000px] space-y-16 px-5 py-16 sm:space-y-24 sm:px-6 sm:py-24">
        {/* Band 1 */}
        <div className="grid grid-cols-1 items-center gap-8 sm:gap-12 md:grid-cols-2">
          <div>
            <h2 className="text-3xl leading-tight font-black text-[#58CC02] sm:text-5xl">
              free. fun. effective.
            </h2>
            <p className="mt-4 text-[17px] leading-relaxed font-semibold text-[#777777]">
              Learning Quranic Arabic with Lisan-ul-Quran is fun and systematic! With bite-sized
              lessons covering Harakat, the 4 Properties of Ism, and Verb Patterns, you’ll earn XP
              and unlock Quranic comprehension step by step.
            </p>
            {showUr && (
              <p dir="rtl" lang="ur" className="urdu-text mt-3 text-base text-[#777777]">
                مختصر اسباق کے ذریعے عربی حروف، اعراب، مرکبات اور افعال آسانی سے سیکھیں۔
              </p>
            )}
          </div>
          <div className="flex justify-center">
            <div className="w-[270px] rounded-3xl border-4 border-[#FFC800] bg-white p-5 shadow-[0_8px_0_#FFC800]">
              <div className="mb-4 h-3 w-full rounded-full bg-[#E5E5E5]">
                <div className="duo-progress-fill h-full w-3/4" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { ar: 'مُسْلِمٌ', lbl: 'Rafa‘' },
                  { ar: 'مُسْلِمًا', lbl: 'Nasb' },
                  { ar: 'مُسْلِمٍ', lbl: 'Jarr' },
                  { ar: 'مُسْلِمُوْنَ', lbl: 'Plural' },
                ].map((card) => (
                  <div
                    key={card.lbl}
                    className="flex flex-col items-center rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-3"
                  >
                    <span dir="rtl" lang="ar" className="arabic-text text-xl font-bold text-[#4B4B4B]">
                      {card.ar}
                    </span>
                    <span className="mt-1 text-xs font-extrabold text-[#1CB0F6]">{card.lbl}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Band 2 */}
        <div className="grid grid-cols-1 items-center gap-12 md:grid-cols-2">
          <div className="order-2 flex justify-center md:order-1">
            <div className="flex max-w-[320px] flex-col items-center rounded-3xl border-2 border-[#84D8FF] bg-[#DDF4FF] p-6 text-center shadow-[0_6px_0_#84D8FF]">
              <BookOpen className="h-12 w-12 text-[#1899D6]" />
              <p className="mt-3 text-lg font-black text-[#042C60]">
                100% Lisan-ul-Quran Syllabus
              </p>
              <p className="mt-1 text-sm font-bold text-[#1899D6]">
                Files 1–4 • 258 Pages • Verified Answer Keys
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[#042C60]">
                  Ism (النحو)
                </span>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[#042C60]">
                  Fi‘l (الصرف)
                </span>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[#042C60]">
                  8 Derived Forms
                </span>
              </div>
            </div>
          </div>
          <div className="order-1 md:order-2">
            <h2 className="text-3xl leading-tight font-black text-[#58CC02] sm:text-5xl">
              backed by proven pedagogy
            </h2>
            <p className="mt-4 text-[17px] leading-relaxed font-semibold text-[#777777]">
              Rather than random tourist phrases, every unit follows Aamir Sohail’s time-tested
              Lisan-ul-Quran sequence — recognizing that Urdu &amp; English learners already connect
              with hundreds of Quranic roots once grammar patterns click.
            </p>
          </div>
        </div>

        {/* Band 3 */}
        <div className="grid grid-cols-1 items-center gap-12 md:grid-cols-2">
          <div>
            <h2 className="text-3xl leading-tight font-black text-[#58CC02] sm:text-5xl">
              stay motivated
            </h2>
            <p className="mt-4 text-[17px] leading-relaxed font-semibold text-[#777777]">
              Build a daily Quranic Arabic habit with streaks, 5 hearts, daily XP quests, Arabic
              voice playback, and instant spaced-repetition re-queueing whenever you miss a rule.
            </p>
          </div>
          <div className="flex justify-center gap-4">
            <div className="animate-float-slow flex h-44 w-36 flex-col items-center justify-center rounded-3xl border-4 border-[#58CC02] bg-white p-4 shadow-[0_6px_0_#58A700]">
              <Flame className="h-14 w-14 fill-[#FF9600] text-[#FF9600]" />
              <span className="mt-2 text-2xl font-black text-[#FF9600]">Streak</span>
              <span className="text-xs font-bold text-[#777777]">Daily Habit</span>
            </div>
            <div className="animate-float-tilt mt-8 flex h-44 w-36 flex-col items-center justify-center rounded-3xl border-4 border-[#E5E5E5] bg-white p-4 shadow-[0_6px_0_#E5E5E5]">
              <Volume2 className="h-14 w-14 text-[#1CB0F6]" />
              <span className="mt-2 text-lg font-black text-[#1CB0F6]">Audio</span>
              <span className="text-xs font-bold text-[#777777]">Tap to Hear</span>
            </div>
          </div>
        </div>
      </section>

      {/* Pale Ice-Blue Section (mirrors "learn anytime, anywhere") */}
      <section className="relative overflow-hidden bg-[#DDF4FF] px-5 py-16 text-center sm:px-6 sm:py-24">
        <div className="mx-auto max-w-[820px]">
          <h2 className="text-3xl leading-tight font-black text-[#042C60] sm:text-5xl">
            master Quranic Arabic,
            <br />
            one root at a time
          </h2>
          <p className="mx-auto mt-4 max-w-[540px] text-base font-bold text-[#1899D6]">
            Interactive Guidebooks on every unit, bilingual English/Urdu grammar toggles, and
            keyboard-shortcut speed.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-5">
            {['ض', 'ق', 'ع', 'ك', 'ف'].map((glyph, i) => (
              <div
                key={glyph}
                className={`flex h-20 w-20 items-center justify-center rounded-2xl border-2 bg-white shadow-[0_6px_0_rgba(0,0,0,0.12)] ${
                  i % 2 === 0 ? 'animate-float-slow' : 'animate-float-tilt'
                }`}
                style={{
                  borderColor: ['#CE82FF', '#FF9600', '#58CC02', '#1CB0F6', '#FF4B4B'][i],
                }}
              >
                <span dir="rtl" lang="ar" className="arabic-text text-4xl font-bold text-[#4B4B4B]">
                  {glyph}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dark Mode Showcase (mirrors "POWER UP WITH SUPER DUOLINGO") */}
      <section className="bg-[#100F3E] px-5 py-16 text-white sm:px-6 sm:py-24">
        <div className="mx-auto grid max-w-[960px] grid-cols-1 items-center gap-10 sm:gap-12 md:grid-cols-2">
          <div className="flex justify-center">
            <div className="flex h-[240px] w-[190px] flex-col items-center justify-center rounded-3xl border-4 border-[#9069CD] bg-[#222151] p-5 shadow-[0_10px_0_#6F4EA1] sm:h-[270px] sm:w-[200px] sm:p-6">
              <GraduationCap className="h-14 w-14 text-[#38EEFF] sm:h-16 sm:w-16" />
              <p dir="rtl" lang="ar" className="quran-text mt-4 text-2xl font-bold text-white sm:text-3xl">
                فَاعِلٌ • مَفْعُوْلٌ
              </p>
              <span className="mt-2 text-xs font-extrabold uppercase tracking-widest text-[#CE82FF]">
                Sarf &amp; Nahw
              </span>
            </div>
          </div>
          <div className="text-center md:text-left">
            <p className="text-sm font-black italic tracking-widest text-white uppercase">
              Unlock all 16 units from
            </p>
            <h2 className="mt-1 bg-gradient-to-r from-[#26F663] via-[#1CB0F6] to-[#FC55FF] bg-clip-text text-3xl font-black italic tracking-tight text-transparent uppercase sm:text-5xl">
              LISAN-UL-QURAN
            </h2>
            <p className="mt-4 text-base font-semibold text-[#D2E4E8]">
              Explore every section from Basic Harakat and Noun Declensions (مُعْرَب و مَبْنِي) all
              the way to the 8 Derived Verb Forms (ثُلَاثِي مَزِيد فِيه).
            </p>
            <div className="mt-7">
              <button type="button" onClick={onGetStarted} className="duo-btn duo-btn-white px-8">
                Start learning free
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Owl Green Footer */}
      <footer className="bg-[#58CC02] px-6 py-16 text-white">
        <div className="mx-auto max-w-[1000px]">
          <div className="flex flex-col items-center justify-between gap-6 border-b border-white/25 pb-10 sm:flex-row">
            <div className="flex items-center gap-3">
              <Globe2 className="h-8 w-8" />
              <div>
                <h3 className="text-2xl font-black">Learn Quranic Arabic with Lisanul Quran</h3>
                <p className="text-sm font-bold text-white/90">
                  Interactive Arabic recreation inspired by Duolingo &amp; Aamir Sohail’s Lisan-ul-Quran
                </p>
              </div>
            </div>
            <button type="button" onClick={onGetStarted} className="duo-btn duo-btn-white px-7">
              Get started
            </button>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-xs font-extrabold tracking-wider uppercase text-white/90">
            <div className="flex flex-wrap gap-6">
              <span>5 Sections • 16 Units</span>
              <span>Ism &amp; Murakkabat</span>
              <span>Past, Present &amp; Weak Verbs</span>
              <span>Derived Forms &amp; Syntax</span>
            </div>
            <span>Bilingual EN / اردو</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
