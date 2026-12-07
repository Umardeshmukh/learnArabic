import React, { useState } from 'react';
import { BookOpen, Check, Dumbbell, Lock, Star, Trophy } from 'lucide-react';
import { SYLLABUS_SECTIONS } from '../data/syllabus';
import { CurriculumUnit, LangMode, LessonNode, UnitColorTheme } from '../types/curriculum';
import { MascotOwl } from './MascotOwl';

interface LearningPathProps {
  langMode: LangMode;
  completedLessonIds: string[];
  onStartLesson: (lessonId: string) => void;
  onOpenGuidebook: (unit: CurriculumUnit) => void;
}

const THEME_STYLES: Record<
  UnitColorTheme,
  { bg: string; border: string; lip: string; textAccent: string }
> = {
  owl: { bg: '#58CC02', border: '#58A700', lip: '#58A700', textAccent: '#D7FFB8' },
  macaw: { bg: '#1CB0F6', border: '#1899D6', lip: '#1899D6', textAccent: '#DDF4FF' },
  beetle: { bg: '#CE82FF', border: '#9069CD', lip: '#9069CD', textAccent: '#F3E8FF' },
  fox: { bg: '#FF9600', border: '#CD7900', lip: '#CD7900', textAccent: '#FFF5D3' },
  peacock: { bg: '#00CD9C', border: '#007C8F', lip: '#007C8F', textAccent: '#C7FFFE' },
};

const SINE_OFFSETS = [0, -48, -72, -48, 0, 48, 72, 48];

export const LearningPath: React.FC<LearningPathProps> = ({
  langMode,
  completedLessonIds,
  onStartLesson,
  onOpenGuidebook,
}) => {
  const [selectedSectionId, setSelectedSectionId] = useState<string>('all');
  const showUr = langMode !== 'en';
  const completedSet = new Set(completedLessonIds);

  // Determine the single "next up" active lesson across the whole tree
  const allLessons = SYLLABUS_SECTIONS.flatMap((s) => s.units.flatMap((u) => u.lessons));
  const nextActiveLessonId =
    allLessons.find((l) => !completedSet.has(l.id))?.id ?? allLessons[0]?.id ?? '';

  const visibleSections =
    selectedSectionId === 'all'
      ? SYLLABUS_SECTIONS
      : SYLLABUS_SECTIONS.filter((s) => s.id === selectedSectionId);

  let globalLessonCounter = 0;

  return (
    <div className="mx-auto max-w-[640px]">
      {/* Section Filter Pills */}
      <div className="no-scrollbar mb-5 flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedSectionId('all')}
          className={`shrink-0 cursor-pointer rounded-xl border-2 px-3.5 py-2 text-xs font-extrabold uppercase tracking-wider transition ${
            selectedSectionId === 'all'
              ? 'border-[#84D8FF] bg-[#DDF4FF] text-[#1899D6]'
              : 'border-[#E5E5E5] bg-white text-[#777777] hover:bg-[#F7F7F7]'
          }`}
        >
          All 5 Sections
        </button>
        {SYLLABUS_SECTIONS.map((sec) => (
          <button
            key={sec.id}
            type="button"
            onClick={() => setSelectedSectionId(sec.id)}
            className={`shrink-0 cursor-pointer rounded-xl border-2 px-3.5 py-2 text-xs font-extrabold uppercase tracking-wider transition ${
              selectedSectionId === sec.id
                ? 'border-[#84D8FF] bg-[#DDF4FF] text-[#1899D6]'
                : 'border-[#E5E5E5] bg-white text-[#777777] hover:bg-[#F7F7F7]'
            }`}
          >
            Sec {sec.sectionNumber}: {sec.titleEn.replace(/^Section \d+:\s*/, '')}
          </button>
        ))}
      </div>

      {/* Sections & Units */}
      <div className="space-y-10">
        {visibleSections.map((section) => (
          <section key={section.id} className="space-y-8">
            <div className="rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-5 py-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-black text-[#4B4B4B]">{section.titleEn}</h2>
                {showUr && (
                  <span dir="rtl" lang="ur" className="urdu-text text-sm font-bold text-[#58A700]">
                    {section.titleUr}
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm font-semibold text-[#777777]">
                {langMode === 'ur' ? section.descriptionUr : section.descriptionEn}
              </p>
            </div>

            {section.units.map((unit) => {
              const style = THEME_STYLES[unit.theme];
              return (
                <div key={unit.id} className="space-y-7">
                  {/* Duolingo Unit Header Banner */}
                  <div
                    className="flex flex-col items-start justify-between gap-3 rounded-2xl px-4 py-4 text-white shadow-[0_4px_0_rgba(0,0,0,0.16)] sm:flex-row sm:items-center sm:gap-4 sm:px-6 sm:py-5"
                    style={{
                      backgroundColor: style.bg,
                      boxShadow: `0 4px 0 ${style.lip}`,
                    }}
                  >
                    <div>
                      <p className="text-[11px] font-extrabold tracking-widest uppercase opacity-90 sm:text-xs">
                        Unit {unit.unitNumber} • {unit.bookPages}
                      </p>
                      <h3 className="mt-0.5 text-lg font-black sm:text-xl">{unit.titleEn}</h3>
                      {showUr && (
                        <p dir="rtl" lang="ur" className="urdu-text text-sm font-bold text-white/95">
                          {unit.titleUr}
                        </p>
                      )}
                      <p className="mt-1 text-xs font-bold text-white/90 sm:text-sm">{unit.subtitleEn}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenGuidebook(unit)}
                      className="flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-white/40 bg-black/10 px-4 py-2 text-xs font-black tracking-wider uppercase text-white transition hover:bg-black/20 sm:w-auto sm:py-2.5"
                    >
                      <BookOpen className="h-4 w-4" />
                      Guidebook
                    </button>
                  </div>

                  {/* Winding Lesson Nodes */}
                  <div className="relative flex flex-col items-center gap-6 overflow-x-hidden py-3 sm:gap-7">
                    {unit.lessons.map((lesson: LessonNode, idx: number) => {
                      const offset = SINE_OFFSETS[globalLessonCounter % SINE_OFFSETS.length];
                      globalLessonCounter += 1;

                      const isDone = completedSet.has(lesson.id);
                      const isCurrent = lesson.id === nextActiveLessonId;
                      // Allow jumping to any unit/lesson freely so learners can explore any syllabus topic,
                      // while still highlighting completed vs next-active vs upcoming cleanly!
                      const nodeBg = isDone ? '#FFC800' : isCurrent ? style.bg : '#FFFFFF';
                      const nodeLip = isDone ? '#CD7900' : isCurrent ? style.lip : '#E5E5E5';
                      const nodeBorder = isDone ? '#CD7900' : isCurrent ? style.border : '#E5E5E5';
                      const iconColor = isDone || isCurrent ? '#FFFFFF' : '#777777';

                      const NodeIcon = isDone
                        ? Check
                        : lesson.kind === 'trophy'
                          ? Trophy
                          : lesson.kind === 'grammar'
                            ? BookOpen
                            : lesson.kind === 'practice'
                              ? Dumbbell
                              : Star;

                      return (
                        <div
                          key={lesson.id}
                          className="path-node-offset relative flex flex-col items-center"
                          style={{ '--node-offset': `${offset}px` } as React.CSSProperties}
                        >
                          {/* Pulsing START Tooltip on Active Node */}
                          {isCurrent && (
                            <div className="animate-bounce mb-2 rounded-xl border-2 border-[#E5E5E5] bg-white px-3.5 py-1.5 text-xs font-black tracking-wider uppercase shadow-[0_2px_0_#E5E5E5]"
                              style={{ color: style.bg }}
                            >
                              START
                            </div>
                          )}

                          <div className="flex items-center gap-4">
                            <button
                              type="button"
                              onClick={() => onStartLesson(lesson.id)}
                              aria-label={`${lesson.titleEn} (${lesson.xpReward} XP)`}
                              className="group relative flex h-[74px] w-[74px] cursor-pointer items-center justify-center rounded-full border-2 transition-transform duration-100 active:translate-y-1"
                              style={{
                                backgroundColor: nodeBg,
                                borderColor: nodeBorder,
                                boxShadow: `0 6px 0 ${nodeLip}`,
                              }}
                            >
                              <NodeIcon
                                className="h-8 w-8 transition-transform group-hover:scale-110"
                                strokeWidth={2.8}
                                color={iconColor}
                              />
                              {!isDone && !isCurrent && (
                                <span className="sr-only">
                                  <Lock />
                                </span>
                              )}
                            </button>

                            {idx === 0 && unit.unitNumber % 2 === 1 && (
                              <div className="hidden opacity-90 sm:block">
                                <MascotOwl
                                  size={68}
                                  mood={isDone ? 'celebrate' : 'happy'}
                                />
                              </div>
                            )}
                          </div>

                          <div className="mt-2.5 text-center">
                            <p className="text-sm font-extrabold text-[#4B4B4B]">
                              {lesson.titleEn}
                            </p>
                            {showUr && (
                              <p dir="rtl" lang="ur" className="urdu-text text-xs text-[#777777]">
                                {lesson.titleUr}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </section>
        ))}
      </div>
    </div>
  );
};
