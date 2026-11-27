import { LessonUnitGroup, PusulaStateV3 } from "./schema";

export interface SubjectResetResult {
  state: PusulaStateV3;
  removedOutcomes: number;
  removedRecords: number;
  affectedWeeks: number[];
}

/**
 * Clears only the timetable coordinates belonging to the selected subject/section.
 * The operation spans every week and keeps all unrelated subjects and sections intact.
 */
export function clearSubjectAcrossWeeks(
  state: PusulaStateV3,
  group: LessonUnitGroup
): SubjectResetResult {
  const coordinates = new Set(group.lessons.map(({ dayIndex, slotIndex }) => `${dayIndex}|${slotIndex}`));
  const nextOutcomes = { ...state.outcomes };
  const nextUpdatedAt = { ...state.outcomeUpdatedAt };
  const nextTeacherNotes = { ...state.teacherNotes };
  const nextDoneMarks = { ...(state.doneMarks || {}) };
  const affectedWeeks = new Set<number>();
  let removedOutcomes = 0;
  let removedRecords = 0;

  const removeMatching = (map: Record<string, unknown>, key: string) => {
    const match = /^(\d+)\|([0-4])\|(\d+)$/.exec(key);
    if (!match || !coordinates.has(`${match[2]}|${match[3]}`)) return;
    affectedWeeks.add(Number(match[1]));
    if (map === nextOutcomes && typeof map[key] === "string" && (map[key] as string).trim()) {
      removedOutcomes += 1;
    }
    if (Object.prototype.hasOwnProperty.call(map, key)) removedRecords += 1;
    delete map[key];
  };

  Object.keys(nextOutcomes).forEach((key) => removeMatching(nextOutcomes, key));
  Object.keys(nextUpdatedAt).forEach((key) => removeMatching(nextUpdatedAt, key));
  Object.keys(nextTeacherNotes).forEach((key) => removeMatching(nextTeacherNotes, key));
  Object.keys(nextDoneMarks).forEach((key) => removeMatching(nextDoneMarks, key));

  return {
    state: {
      ...state,
      outcomes: nextOutcomes,
      outcomeUpdatedAt: nextUpdatedAt,
      teacherNotes: nextTeacherNotes,
      doneMarks: nextDoneMarks,
      updatedAt: Date.now()
    },
    removedOutcomes,
    removedRecords,
    affectedWeeks: Array.from(affectedWeeks).sort((a, b) => a - b)
  };
}

export function clearSubjectForWeek(
  state: PusulaStateV3,
  group: LessonUnitGroup,
  week: number
): SubjectResetResult {
  const coordinates = new Set(group.lessons.map(({ dayIndex, slotIndex }) => `${dayIndex}|${slotIndex}`));
  const nextOutcomes = { ...state.outcomes };
  const nextUpdatedAt = { ...state.outcomeUpdatedAt };
  const nextTeacherNotes = { ...state.teacherNotes };
  const nextDoneMarks = { ...(state.doneMarks || {}) };
  let removedOutcomes = 0;
  let removedRecords = 0;

  const removeMatching = (map: Record<string, unknown>, key: string) => {
    const match = /^(\d+)\|([0-4])\|(\d+)$/.exec(key);
    if (!match || Number(match[1]) !== week || !coordinates.has(`${match[2]}|${match[3]}`)) return;
    if (map === nextOutcomes && typeof map[key] === "string" && (map[key] as string).trim()) {
      removedOutcomes += 1;
    }
    if (Object.prototype.hasOwnProperty.call(map, key)) removedRecords += 1;
    delete map[key];
  };

  Object.keys(nextOutcomes).forEach((key) => removeMatching(nextOutcomes, key));
  Object.keys(nextUpdatedAt).forEach((key) => removeMatching(nextUpdatedAt, key));
  Object.keys(nextTeacherNotes).forEach((key) => removeMatching(nextTeacherNotes, key));
  Object.keys(nextDoneMarks).forEach((key) => removeMatching(nextDoneMarks, key));

  return {
    state: {
      ...state,
      outcomes: nextOutcomes,
      outcomeUpdatedAt: nextUpdatedAt,
      teacherNotes: nextTeacherNotes,
      doneMarks: nextDoneMarks,
      updatedAt: Date.now()
    },
    removedOutcomes,
    removedRecords,
    affectedWeeks: removedRecords > 0 ? [week] : []
  };
}
