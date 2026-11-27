import { clearSubjectOutcomes } from "./schema";
import type { PusulaStateV3 } from "./schema";

export type SubjectBackupResult = "saved" | "shared" | "download-started" | "cancelled";

export interface PendingSubjectBackup {
  subject: string;
  stateSnapshot: string;
}

export type SubjectResetResult =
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
): Promise<SubjectResetResult> {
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
): SubjectResetResult {
  if (pending.subject !== subject || pending.stateSnapshot !== snapshotState(currentState)) {
    return { status: "stale" };
  }

  const reset = clearSubjectOutcomes(currentState, subject);
  if (reset.removedCount === 0) return { status: "empty" };
  onReset(reset.nextState);
  return { status: "reset", removedCount: reset.removedCount };
}
