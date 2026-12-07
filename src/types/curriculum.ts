export type LangMode = 'en' | 'bilingual' | 'ur';

export type UnitColorTheme = 'owl' | 'macaw' | 'beetle' | 'fox' | 'peacock';

export type LessonNodeKind = 'lesson' | 'practice' | 'grammar' | 'trophy';

export type Exercise =
  | {
      id: string;
      type: 'glyph_sound';
      promptEn: string;
      promptUr: string;
      arabicDisplay: string;
      transliteration?: string;
      audioText?: string;
      options: { id: string; labelEn: string; labelUr?: string }[];
      correctId: string;
      explanationEn: string;
      explanationUr: string;
      bookPage?: number;
    }
  | {
      id: string;
      type: 'listen_select';
      promptEn: string;
      promptUr: string;
      audioText: string;
      spokenDisplayHint: string;
      options: { id: string; labelEn: string; arabicSub?: string }[];
      correctId: string;
      explanationEn: string;
      explanationUr: string;
      bookPage?: number;
    }
  | {
      id: string;
      type: 'script_pick';
      promptEn: string;
      promptUr: string;
      targetCue: string;
      options: { id: string; arabic: string; translit?: string }[];
      correctId: string;
      explanationEn: string;
      explanationUr: string;
      bookPage?: number;
    }
  | {
      id: string;
      type: 'word_bank';
      promptEn: string;
      promptUr: string;
      sourceText: string;
      sourceDir: 'rtl' | 'ltr';
      bankDir: 'rtl' | 'ltr';
      correctSequence: string[];
      distractors: string[];
      translationHint?: string;
      explanationEn: string;
      explanationUr: string;
      bookPage?: number;
    }
  | {
      id: string;
      type: 'match_pairs';
      promptEn: string;
      promptUr: string;
      pairs: { id: string; arabic: string; meaningEn: string; meaningUr?: string }[];
      explanationEn: string;
      explanationUr: string;
      bookPage?: number;
    };

export interface GuidebookRuleRow {
  arabic: string;
  translit?: string;
  en: string;
  ur: string;
}

export interface GuidebookTable {
  titleEn: string;
  titleUr: string;
  headers: string[];
  rows: string[][];
}

export interface GuidebookContent {
  summaryEn: string;
  summaryUr: string;
  keyRules: GuidebookRuleRow[];
  table?: GuidebookTable;
  quranicExamples?: { arabic: string; en: string; ur: string; ref?: string }[];
}

export interface LessonNode {
  id: string;
  titleEn: string;
  titleUr: string;
  kind: LessonNodeKind;
  xpReward: number;
  exercises: Exercise[];
}

export interface CurriculumUnit {
  id: string;
  unitNumber: number;
  titleEn: string;
  titleUr: string;
  subtitleEn: string;
  subtitleUr: string;
  bookPages: string;
  theme: UnitColorTheme;
  guidebook: GuidebookContent;
  lessons: LessonNode[];
}

export interface CurriculumSection {
  id: string;
  sectionNumber: number;
  titleEn: string;
  titleUr: string;
  descriptionEn: string;
  descriptionUr: string;
  units: CurriculumUnit[];
}

export interface UserProgressState {
  hasOnboarded: boolean;
  langMode: LangMode;
  dailyGoalMinutes: number;
  dailyXpGoal: number;
  dailyXpEarned: number;
  totalXp: number;
  streakDays: number;
  gems: number;
  hearts: number;
  maxHearts: number;
  completedLessonIds: string[];
  mistakeExerciseIds: string[];
  soundMuted: boolean;
  learningReason: string;
  proficiencyLevel: string;
  quests: {
    lessonsToday: number;
    xpToday: number;
    perfectLessons: number;
  };
}
