import { clearSubjectOutcomes } from "./schema";
import type { LessonUnitGroup, PusulaStateV3 } from "./schema";

export interface SubjectClearResult {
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
): SubjectClearResult {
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
): SubjectClearResult {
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


export type SubjectBackupResult = "saved" | "shared" | "download-started" | "cancelled";

export interface PendingSubjectBackup {
  subject: string;
  stateSnapshot: string;
}

export type SubjectBackupResetResult =
  | { status: "reset"; removedCount: number }
  | { status: "empty" | "cancelled" | "stale" }
  | { status: "download-started"; pending: PendingSubjectBackup };

export function snapshotState(state: PusulaStateV3): string {
  return JSON.stringify(state);
}

export async function backupAndResetSubject(
  state: PusulaStateV3,
  subject: string,
  createBackup: (blob: Blob) => Promise<SubjectBackupResult>,
  getCurrentState: () => PusulaStateV3,
  onReset: (nextState: PusulaStateV3) => void
): Promise<SubjectBackupResetResult> {
  const stateSnapshot = snapshotState(state);
  if (clearSubjectOutcomes(state, subject).removedCount === 0) return { status: "empty" };

  const backupResult = await createBackup(
    new Blob([JSON.stringify(state, null, 2)], { type: "application/json;charset=utf-8" })
  );

  if (backupResult === "cancelled") return { status: "cancelled" };
  if (backupResult === "download-started") {
    return { status: "download-started", pending: { subject, stateSnapshot } };
  }

  const currentState = getCurrentState();
  if (snapshotState(currentState) !== stateSnapshot) return { status: "stale" };

  const reset = clearSubjectOutcomes(currentState, subject);
  if (reset.removedCount === 0) return { status: "empty" };
  onReset(reset.nextState);
  return { status: "reset", removedCount: reset.removedCount };
}

export function confirmDownloadedSubjectBackup(
  pending: PendingSubjectBackup,
  currentState: PusulaStateV3,
  subject: string,
  onReset: (nextState: PusulaStateV3) => void
): SubjectBackupResetResult {
  if (pending.subject !== subject || pending.stateSnapshot !== snapshotState(currentState)) {
    return { status: "stale" };
  }

  const reset = clearSubjectOutcomes(currentState, subject);
  if (reset.removedCount === 0) return { status: "empty" };
  onReset(reset.nextState);
  return { status: "reset", removedCount: reset.removedCount };
}


export interface PendingSubjectGroupBackup {
  groupKey: string;
  allWeeks: boolean;
  week: number;
  stateSnapshot: string;
}

export type SubjectGroupBackupResetResult =
  | { status: "reset"; removedRecords: number; removedOutcomes: number }
  | { status: "empty" | "cancelled" | "stale" }
  | { status: "download-started"; pending: PendingSubjectGroupBackup };

/**
 * Requires a completed backup before clearing the selected subject/section.
 * The state snapshot prevents a delayed backup from clearing newer edits.
 */
export async function backupAndResetSubjectGroup(
  state: PusulaStateV3,
  group: LessonUnitGroup,
  allWeeks: boolean,
  week: number,
  createBackup: (blob: Blob) => Promise<SubjectBackupResult>,
  getCurrentState: () => PusulaStateV3,
  onReset: (nextState: PusulaStateV3) => void
): Promise<SubjectGroupBackupResetResult> {
  const stateSnapshot = snapshotState(state);
  const preview = allWeeks
    ? clearSubjectAcrossWeeks(state, group)
    : clearSubjectForWeek(state, group, week);
  if (preview.removedRecords === 0) return { status: "empty" };

  const backupResult = await createBackup(
    new Blob([JSON.stringify(state, null, 2)], { type: "application/json;charset=utf-8" })
  );
  if (backupResult === "cancelled") return { status: "cancelled" };
  if (backupResult === "download-started") {
    return {
      status: "download-started",
      pending: { groupKey: group.groupKey, allWeeks, week, stateSnapshot }
    };
  }

  const currentState = getCurrentState();
  if (snapshotState(currentState) !== stateSnapshot) return { status: "stale" };
  const reset = allWeeks
    ? clearSubjectAcrossWeeks(currentState, group)
    : clearSubjectForWeek(currentState, group, week);
  if (reset.removedRecords === 0) return { status: "empty" };
  onReset(reset.state);
  return {
    status: "reset",
    removedRecords: reset.removedRecords,
    removedOutcomes: reset.removedOutcomes
  };
}

export function confirmDownloadedSubjectGroupBackup(
  pending: PendingSubjectGroupBackup,
  currentState: PusulaStateV3,
  group: LessonUnitGroup,
  onReset: (nextState: PusulaStateV3) => void
): SubjectGroupBackupResetResult {
  if (pending.groupKey !== group.groupKey || pending.stateSnapshot !== snapshotState(currentState)) {
    return { status: "stale" };
  }
  const reset = pending.allWeeks
    ? clearSubjectAcrossWeeks(currentState, group)
    : clearSubjectForWeek(currentState, group, pending.week);
  if (reset.removedRecords === 0) return { status: "empty" };
  onReset(reset.state);
  return {
    status: "reset",
    removedRecords: reset.removedRecords,
    removedOutcomes: reset.removedOutcomes
  };
}
