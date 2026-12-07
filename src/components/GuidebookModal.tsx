import React from 'react';
import { BookOpen, Volume2, X } from 'lucide-react';
import { CurriculumUnit, LangMode } from '../types/curriculum';
import { speakArabic } from '../utils/audio';

interface GuidebookModalProps {
  unit: CurriculumUnit | null;
  langMode: LangMode;
  soundMuted: boolean;
  onClose: () => void;
  onStartUnitLesson: (lessonId: string) => void;
}

export const GuidebookModal: React.FC<GuidebookModalProps> = ({
  unit,
  langMode,
  soundMuted,
  onClose,
  onStartUnitLesson,
}) => {
  if (!unit) return null;

  const showUr = langMode !== 'en';
  const showEn = langMode !== 'ur';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Unit ${unit.unitNumber} Guidebook`}
    >
      <div className="animate-drawer flex max-h-[92vh] w-full max-w-[720px] flex-col overflow-hidden rounded-t-3xl border-2 border-[#E5E5E5] bg-white shadow-2xl sm:max-h-[88vh] sm:rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-[#E5E5E5] px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DDF4FF] text-[#1CB0F6]">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-extrabold tracking-wider text-[#1CB0F6] uppercase">
                Unit {unit.unitNumber} Guidebook • Lisan-ul-Quran {unit.bookPages}
              </p>
              <h2 className="text-xl font-black text-[#4B4B4B]">{unit.titleEn}</h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close guidebook"
            className="cursor-pointer rounded-xl p-2 text-[#AFAFAF] hover:bg-[#F7F7F7] hover:text-[#4B4B4B]"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:space-y-6 sm:p-6">
          {/* Summary */}
          <div className="rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-5">
            {showEn && (
              <p className="text-[15px] leading-relaxed font-semibold text-[#4B4B4B]">
                {unit.guidebook.summaryEn}
              </p>
            )}
            {showUr && (
              <p dir="rtl" lang="ur" className="urdu-text mt-2 text-base text-[#4B4B4B]">
                {unit.guidebook.summaryUr}
              </p>
            )}
          </div>

          {/* Key Rules */}
          <div>
            <h3 className="mb-3 text-sm font-black tracking-wider text-[#777777] uppercase">
              Key Grammar Rules &amp; Examples
            </h3>
            <div className="space-y-3">
              {unit.guidebook.keyRules.map((rule, i) => (
                <div
                  key={i}
                  className="flex flex-col justify-between gap-3 rounded-2xl border-2 border-[#E5E5E5] bg-white p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex-1">
                    {showEn && <p className="text-sm font-bold text-[#4B4B4B]">{rule.en}</p>}
                    {showUr && (
                      <p dir="rtl" lang="ur" className="urdu-text mt-1 text-sm text-[#777777]">
                        {rule.ur}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => speakArabic(rule.arabic, soundMuted)}
                    className="flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border-2 border-[#84D8FF] bg-[#DDF4FF] px-3.5 py-2 text-[#1899D6] transition hover:brightness-95"
                  >
                    <Volume2 className="h-4 w-4 shrink-0" />
                    <span dir="rtl" lang="ar" className="quran-text text-lg font-bold">
                      {rule.arabic}
                    </span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Grammar Chart Table (if present) */}
          {unit.guidebook.table && (
            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-black tracking-wider text-[#777777] uppercase">
                  {unit.guidebook.table.titleEn}
                </h3>
                {showUr && (
                  <span dir="rtl" lang="ur" className="urdu-text text-xs font-bold text-[#58A700]">
                    {unit.guidebook.table.titleUr}
                  </span>
                )}
              </div>
              <div className="overflow-x-auto rounded-2xl border-2 border-[#E5E5E5]">
                <table className="w-full border-collapse text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-[#4B4B4B] text-white">
                      {unit.guidebook.table.headers.map((h) => (
                        <th key={h} className="px-2.5 py-2 font-extrabold sm:px-4 sm:py-2.5">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5E5]">
                    {unit.guidebook.table.rows.map((row, ri) => (
                      <tr key={ri} className={ri % 2 === 0 ? 'bg-white' : 'bg-[#F7F7F7]'}>
                        {row.map((cell, ci) => {
                          const hasArabic = /[\u0600-\u06FF]/.test(cell);
                          return (
                            <td
                              key={ci}
                              dir={hasArabic ? 'rtl' : 'ltr'}
                              lang={hasArabic ? 'ar' : 'en'}
                              className={`px-2.5 py-2 font-bold sm:px-4 sm:py-2.5 ${
                                hasArabic ? 'quran-text text-base text-[#042C60] sm:text-lg' : 'text-[#4B4B4B]'
                              }`}
                            >
                              {cell}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer Action */}
        <div className="flex items-center justify-between border-t-2 border-[#E5E5E5] bg-[#F7F7F7] px-6 py-4">
          <button type="button" onClick={onClose} className="duo-btn duo-btn-ghost !h-11">
            Close
          </button>
          {unit.lessons[0] && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onStartUnitLesson(unit.lessons[0].id);
              }}
              className="duo-btn !h-11"
            >
              Practice Unit {unit.unitNumber}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
