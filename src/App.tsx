import { useEffect, useState } from 'react';
import { AppShell, ActiveTab } from './components/AppShell';
import { GuidebookModal } from './components/GuidebookModal';
import { LandingPage } from './components/LandingPage';
import { LearningPath } from './components/LearningPath';
import { LessonPlayer } from './components/LessonPlayer';
import { OnboardingFlow } from './components/OnboardingFlow';
import {
  GrammarTablesView,
  LettersReferenceView,
  PracticeHubView,
  ProfileView,
} from './components/SecondaryViews';
import { findAllExercisesByIds, findLessonById, SYLLABUS_SECTIONS } from './data/syllabus';
import { CurriculumUnit, LangMode, LessonNode, UserProgressState } from './types/curriculum';

const STORAGE_KEY = 'lisanul_quran_progress_v1';

const DEFAULT_PROGRESS: UserProgressState = {
  hasOnboarded: false,
  langMode: 'en',
  dailyGoalMinutes: 10,
  dailyXpGoal: 50,
  dailyXpEarned: 0,
  totalXp: 0,
  streakDays: 1,
  gems: 100,
  hearts: 5,
  maxHearts: 5,
  completedLessonIds: [],
  mistakeExerciseIds: [],
  soundMuted: false,
  learningReason: 'quran',
  proficiencyLevel: 'new',
  quests: {
    lessonsToday: 0,
    xpToday: 0,
    perfectLessons: 0,
  },
};

type ViewScreen = 'landing' | 'onboarding' | 'app' | 'lesson';

export function App() {
  const [progress, setProgress] = useState<UserProgressState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return { ...DEFAULT_PROGRESS, ...JSON.parse(raw) };
    } catch {
      // ignore storage read error
    }
    return DEFAULT_PROGRESS;
  });

  const [screen, setScreen] = useState<ViewScreen>('landing');
  const [activeTab, setActiveTab] = useState<ActiveTab>('learn');
  const [activeLesson, setActiveLesson] = useState<{
    lesson: LessonNode;
    unitTitle: string;
  } | null>(null);
  const [guidebookUnit, setGuidebookUnit] = useState<CurriculumUnit | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage write error
    }
  }, [progress]);

  const totalLessonsCount = SYLLABUS_SECTIONS.reduce(
    (acc, sec) => acc + sec.units.reduce((uAcc, u) => uAcc + u.lessons.length, 0),
    0,
  );

  const launchLessonById = (lessonId: string) => {
    const found = findLessonById(lessonId);
    if (!found) return;
    if (progress.hearts <= 0) {
      setProgress((p) => ({ ...p, hearts: p.maxHearts }));
    }
    setActiveLesson({
      lesson: found.lesson,
      unitTitle: `Unit ${found.unit.unitNumber}: ${found.unit.titleEn}`,
    });
    setScreen('lesson');
  };

  const launchMistakeReview = () => {
    const exercises = findAllExercisesByIds(progress.mistakeExerciseIds);
    if (exercises.length === 0) return;
    setActiveLesson({
      lesson: {
        id: 'mistake-review',
        titleEn: 'Mistake Review',
        titleUr: 'غلطیوں کی دہرائی',
        kind: 'practice',
        xpReward: 15,
        exercises: exercises.slice(0, 8),
      },
      unitTitle: 'Practice Hub',
    });
    setScreen('lesson');
  };

  const launchQuickDrill = () => {
    const firstUnit = SYLLABUS_SECTIONS[0].units[0];
    if (firstUnit.lessons[0]) {
      launchLessonById(firstUnit.lessons[0].id);
    }
  };

  if (screen === 'landing') {
    return (
      <LandingPage
        langMode={progress.langMode}
        onChangeLangMode={(mode: LangMode) => setProgress((p) => ({ ...p, langMode: mode }))}
        onGetStarted={() => setScreen('onboarding')}
        onContinueToPath={() => {
          setProgress((p) => ({ ...p, hasOnboarded: true }));
          setScreen('app');
        }}
        hasExistingProgress={progress.hasOnboarded || progress.completedLessonIds.length > 0}
      />
    );
  }

  if (screen === 'onboarding') {
    return (
      <OnboardingFlow
        langMode={progress.langMode}
        soundMuted={progress.soundMuted}
        onBackToHome={() => setScreen('landing')}
        onComplete={({ reason, proficiency, dailyGoalMinutes, startMode }) => {
          const goalXpMap: Record<number, number> = { 5: 20, 10: 50, 15: 75, 20: 100 };
          setProgress((p) => ({
            ...p,
            hasOnboarded: true,
            learningReason: reason,
            proficiencyLevel: proficiency,
            dailyGoalMinutes,
            dailyXpGoal: goalXpMap[dailyGoalMinutes] ?? 50,
          }));
          if (startMode === 'scratch') {
            launchLessonById('u1-l1');
          } else {
            setScreen('app');
            setActiveTab('learn');
          }
        }}
      />
    );
  }

  if (screen === 'lesson' && activeLesson) {
    return (
      <LessonPlayer
        key={activeLesson.lesson.id}
        lesson={activeLesson.lesson}
        unitTitle={activeLesson.unitTitle}
        langMode={progress.langMode}
        hearts={progress.hearts}
        maxHearts={progress.maxHearts}
        soundMuted={progress.soundMuted}
        onQuit={() => {
          setActiveLesson(null);
          setScreen('app');
        }}
        onLoseHeart={() =>
          setProgress((p) => ({ ...p, hearts: Math.max(0, p.hearts - 1) }))
        }
        onRecordMistake={(exerciseId) =>
          setProgress((p) => ({
            ...p,
            mistakeExerciseIds: p.mistakeExerciseIds.includes(exerciseId)
              ? p.mistakeExerciseIds
              : [...p.mistakeExerciseIds, exerciseId],
          }))
        }
        onCompleteLesson={({ xpEarned, perfect }) => {
          const lid = activeLesson.lesson.id;
          setProgress((p) => ({
            ...p,
            totalXp: p.totalXp + xpEarned,
            dailyXpEarned: p.dailyXpEarned + xpEarned,
            gems: p.gems + (perfect ? 15 : 10),
            completedLessonIds:
              lid === 'mistake-review' || p.completedLessonIds.includes(lid)
                ? p.completedLessonIds
                : [...p.completedLessonIds, lid],
            mistakeExerciseIds:
              lid === 'mistake-review' ? [] : p.mistakeExerciseIds,
            quests: {
              lessonsToday: p.quests.lessonsToday + 1,
              xpToday: p.quests.xpToday + xpEarned,
              perfectLessons: p.quests.perfectLessons + (perfect ? 1 : 0),
            },
          }));
          setActiveLesson(null);
          setScreen('app');
          setActiveTab('learn');
        }}
      />
    );
  }

  return (
    <>
      <AppShell
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onGoHomeLanding={() => setScreen('landing')}
        progress={progress}
        onChangeLangMode={(mode) => setProgress((p) => ({ ...p, langMode: mode }))}
        onToggleSound={() => setProgress((p) => ({ ...p, soundMuted: !p.soundMuted }))}
        onRefillHearts={() => setProgress((p) => ({ ...p, hearts: p.maxHearts }))}
      >
        {activeTab === 'learn' && (
          <LearningPath
            langMode={progress.langMode}
            completedLessonIds={progress.completedLessonIds}
            onStartLesson={launchLessonById}
            onOpenGuidebook={(unit) => setGuidebookUnit(unit)}
          />
        )}

        {activeTab === 'letters' && (
          <LettersReferenceView
            soundMuted={progress.soundMuted}
            langMode={progress.langMode}
          />
        )}

        {activeTab === 'guidebooks' && (
          <GrammarTablesView
            langMode={progress.langMode}
            onOpenGuidebook={(unit) => setGuidebookUnit(unit)}
          />
        )}

        {activeTab === 'practice' && (
          <PracticeHubView
            progress={progress}
            onStartMistakeReview={launchMistakeReview}
            onRefillHearts={() => setProgress((p) => ({ ...p, hearts: p.maxHearts }))}
            onStartQuickDrill={launchQuickDrill}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            progress={progress}
            totalLessonsCount={totalLessonsCount}
            onChangeLangMode={(mode) => setProgress((p) => ({ ...p, langMode: mode }))}
            onToggleSound={() => setProgress((p) => ({ ...p, soundMuted: !p.soundMuted }))}
            onResetProgress={() => {
              localStorage.removeItem(STORAGE_KEY);
              setProgress({ ...DEFAULT_PROGRESS, hasOnboarded: true });
            }}
          />
        )}
      </AppShell>

      <GuidebookModal
        unit={guidebookUnit}
        langMode={progress.langMode}
        soundMuted={progress.soundMuted}
        onClose={() => setGuidebookUnit(null)}
        onStartUnitLesson={launchLessonById}
      />
    </>
  );
}

export default App;
