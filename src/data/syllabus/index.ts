import { CurriculumSection, CurriculumUnit, LessonNode } from '../../types/curriculum';
import { section1Foundations, ALPHABET_DATA } from './section1Foundations';
import { section2Nouns } from './section2Nouns';
import { section3Phrases } from './section3Phrases';
import { section4Verbs } from './section4Verbs';
import { section5Advanced } from './section5Advanced';

export const SYLLABUS_SECTIONS: CurriculumSection[] = [
  section1Foundations,
  section2Nouns,
  section3Phrases,
  section4Verbs,
  section5Advanced,
];

export { ALPHABET_DATA };

export function getAllUnits(): CurriculumUnit[] {
  return SYLLABUS_SECTIONS.flatMap((s) => s.units);
}

export function findLessonById(lessonId: string): {
  section: CurriculumSection;
  unit: CurriculumUnit;
  lesson: LessonNode;
} | null {
  for (const section of SYLLABUS_SECTIONS) {
    for (const unit of section.units) {
      for (const lesson of unit.lessons) {
        if (lesson.id === lessonId) {
          return { section, unit, lesson };
        }
      }
    }
  }
  return null;
}

export function findAllExercisesByIds(ids: string[]) {
  const wanted = new Set(ids);
  const found = [];
  for (const section of SYLLABUS_SECTIONS) {
    for (const unit of section.units) {
      for (const lesson of unit.lessons) {
        for (const ex of lesson.exercises) {
          if (wanted.has(ex.id)) {
            found.push(ex);
          }
        }
      }
    }
  }
  return found;
}
