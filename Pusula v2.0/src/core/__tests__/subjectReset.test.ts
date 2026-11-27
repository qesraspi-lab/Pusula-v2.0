import { describe, expect, it, vi } from "vitest";
import { createDefaultStateV3 } from "../storage";
import { backupAndResetSubject, confirmDownloadedSubjectBackup, backupAndResetSubjectGroup, confirmDownloadedSubjectGroupBackup, clearSubjectAcrossWeeks, clearSubjectForWeek } from "../subjectReset";
import type { SubjectBackupResult } from "../subjectReset";
import type { LessonUnitGroup, PusulaStateV3 } from "../schema";

const baseState: PusulaStateV3 = {
  version: 3,
  kademe: "ortaokul",
  mode: "brans",
  gradeLabel: "7. Sınıf",
  slotsPerDay: 6,
  maxWeek: 45,
  startMonday: "2026-09-14",
  weekHolidays: [],
  dayHolidays: {},
  timetable: [
    [{ subject: "Matematik", section: "7/A" }, { subject: "Türkçe", section: "7/A" }],
    [{ subject: "Matematik", section: "7/A" }],
    [], [], []
  ],
  outcomes: {
    "1|0|0": "Matematik 1",
    "2|0|0": "Matematik 2",
    "1|0|1": "Türkçe 1",
    "1|1|0": "Matematik 3"
  },
  outcomeUpdatedAt: { "1|0|0": 1, "2|0|0": 2, "1|0|1": 3, "1|1|0": 4 },
  teacherNotes: { "1|0|0": "Not", "1|0|1": "Türkçe notu" },
  doneMarks: { "1|0|0": 10, "1|0|1": 11 },
  updatedAt: 1
};

const mathGroup: LessonUnitGroup = {
  groupKey: "7/a||matematik",
  subject: "Matematik",
  section: "7/A",
  displayTitle: "7/A · Matematik",
  firstOrder: 0,
  lessons: [{ dayIndex: 0, slotIndex: 0 }, { dayIndex: 1, slotIndex: 0 }]
};

describe("subject reset", () => {
  it("clears only the selected subject and section across all weeks, including notes and done marks", () => {
    const result = clearSubjectAcrossWeeks(baseState, mathGroup);
    expect(result.state.outcomes).toEqual({ "1|0|1": "Türkçe 1" });
    expect(result.state.teacherNotes).toEqual({ "1|0|1": "Türkçe notu" });
    expect(result.state.doneMarks).toEqual({ "1|0|1": 11 });
    expect(result.state.outcomeUpdatedAt).toEqual({ "1|0|1": 3 });
    expect(result.removedOutcomes).toBe(3);
  });

  it("applies cleanup when only notes or done marks exist", () => {
    const metadataOnly: PusulaStateV3 = {
      ...baseState,
      outcomes: { "1|0|1": "Türkçe 1" },
      outcomeUpdatedAt: { "1|0|1": 3 },
      teacherNotes: { "1|0|0": "Only note" },
      doneMarks: { "1|0|0": 10 }
    };
    const result = clearSubjectAcrossWeeks(metadataOnly, mathGroup);
    expect(result.removedOutcomes).toBe(0);
    expect(result.removedRecords).toBe(2);
    expect(result.state.teacherNotes).toEqual({});
    expect(result.state.doneMarks).toEqual({});
  });
  it("clears only the selected subject in the requested week", () => {
    const result = clearSubjectForWeek(baseState, mathGroup, 1);
    expect(result.state.outcomes).toEqual({ "2|0|0": "Matematik 2" , "1|0|1": "Türkçe 1" });
    expect(result.state.teacherNotes).toEqual({ "1|0|1": "Türkçe notu" });
    expect(result.removedOutcomes).toBe(2);
  });
});

function makeState() {
  const state = createDefaultStateV3();
  state.timetable[0][0] = { subject: "Türkçe" };
  state.outcomes = { "1|0|0": "İlk Türkçe kazanımı" };
  state.outcomeUpdatedAt = { "1|0|0": 100 };
  return state;
}

describe("subject reset backup consistency", () => {
  it.each(["shared", "saved"] as SubjectBackupResult[])(
    "%s tamamlanırken veri değişirse eski state sıfırlanmaz",
    async (backupResult) => {
      const initial = makeState();
      let current = initial;
      let finishBackup!: (result: SubjectBackupResult) => void;
      const backup = new Promise<SubjectBackupResult>((resolve) => { finishBackup = resolve; });
      const onReset = vi.fn();
      const run = backupAndResetSubject(initial, "Türkçe", () => backup, () => current, onReset);

      current = {
        ...initial,
        outcomes: { ...initial.outcomes, "2|0|0": "Bekleme sırasında eklenen kazanım" },
        outcomeUpdatedAt: { ...initial.outcomeUpdatedAt, "2|0|0": 200 },
        updatedAt: initial.updatedAt + 1
      };
      finishBackup(backupResult);

      await expect(run).resolves.toEqual({ status: "stale" });
      expect(onReset).not.toHaveBeenCalled();
      expect(current.outcomes["2|0|0"]).toBe("Bekleme sırasında eklenen kazanım");
    }
  );

  it("klasik indirme onayından önce veri değişirse eski yedekle sıfırlamayı reddeder", async () => {
    const initial = makeState();
    const onReset = vi.fn();
    const prepared = await backupAndResetSubject(
      initial,
      "Türkçe",
      async () => "download-started",
      () => initial,
      onReset
    );
    expect(prepared.status).toBe("download-started");
    if (prepared.status !== "download-started") throw new Error("Pending backup expected");

    const changed = {
      ...initial,
      outcomes: { ...initial.outcomes, "2|0|0": "Yeni kazanım" },
      updatedAt: initial.updatedAt + 1
    };
    expect(confirmDownloadedSubjectBackup(prepared.pending, changed, "Türkçe", onReset)).toEqual({ status: "stale" });
    expect(onReset).not.toHaveBeenCalled();
  });

  it("klasik indirme onayı yalnızca aynı veri snapshot'ı için sıfırlama yapar", async () => {
    const state = makeState();
    const onReset = vi.fn();
    const prepared = await backupAndResetSubject(
      state,
      "Türkçe",
      async () => "download-started",
      () => state,
      onReset
    );
    if (prepared.status !== "download-started") throw new Error("Pending backup expected");

    expect(confirmDownloadedSubjectBackup(prepared.pending, state, "Türkçe", onReset)).toEqual({
      status: "reset",
      removedCount: 1
    });
    expect(onReset).toHaveBeenCalledOnce();
    expect(onReset.mock.calls[0][0].outcomes).toEqual({});
  });

  it("yedekleme iptalinde sıfırlama callback'i çalışmaz", async () => {
    const state = makeState();
    const onReset = vi.fn();
    await expect(backupAndResetSubject(state, "Türkçe", async () => "cancelled", () => state, onReset))
      .resolves.toEqual({ status: "cancelled" });
    expect(onReset).not.toHaveBeenCalled();
  });

  it("yedekleme hatasında sıfırlama callback'i çalışmaz", async () => {
    const state = makeState();
    const onReset = vi.fn();
    await expect(backupAndResetSubject(
      state,
      "Türkçe",
      async () => { throw new Error("backup failed"); },
      () => state,
      onReset
    )).rejects.toThrow("backup failed");
    expect(onReset).not.toHaveBeenCalled();
  });
});


describe("subject and section reset backup gate", () => {
  it("creates a backup before clearing only the selected section in the current week", async () => {
    const backup = vi.fn().mockResolvedValue("saved" as SubjectBackupResult);
    const onReset = vi.fn();
    const result = await backupAndResetSubjectGroup(
      baseState,
      mathGroup,
      false,
      1,
      backup,
      () => baseState,
      onReset
    );

    expect(backup).toHaveBeenCalledOnce();
    expect(result).toEqual({ status: "reset", removedRecords: 6, removedOutcomes: 2 });
    expect(onReset).toHaveBeenCalledOnce();
    expect(onReset.mock.calls[0][0].outcomes).toEqual({
      "2|0|0": "Matematik 2",
      "1|0|1": "Türkçe 1"
    });
  });

  it("does not reset when backup is cancelled", async () => {
    const onReset = vi.fn();
    const result = await backupAndResetSubjectGroup(
      baseState,
      mathGroup,
      true,
      1,
      async () => "cancelled",
      () => baseState,
      onReset
    );
    expect(result).toEqual({ status: "cancelled" });
    expect(onReset).not.toHaveBeenCalled();
  });

  it("rejects a completed backup if the state changed while the backup was being saved", async () => {
    let current = baseState;
    let finishBackup!: (result: SubjectBackupResult) => void;
    const backup = new Promise<SubjectBackupResult>((resolve) => { finishBackup = resolve; });
    const onReset = vi.fn();
    const run = backupAndResetSubjectGroup(
      baseState,
      mathGroup,
      true,
      1,
      () => backup,
      () => current,
      onReset
    );

    current = {
      ...baseState,
      outcomes: { ...baseState.outcomes, "3|0|0": "Yeni kayıt" },
      updatedAt: baseState.updatedAt + 1
    };
    finishBackup("saved");

    await expect(run).resolves.toEqual({ status: "stale" });
    expect(onReset).not.toHaveBeenCalled();
    expect(current.outcomes["3|0|0"]).toBe("Yeni kayıt");
  });

  it("requires explicit confirmation after a classic download starts", async () => {
    const onReset = vi.fn();
    const prepared = await backupAndResetSubjectGroup(
      baseState,
      mathGroup,
      true,
      1,
      async () => "download-started",
      () => baseState,
      onReset
    );
    expect(prepared.status).toBe("download-started");
    if (prepared.status !== "download-started") throw new Error("Pending backup expected");

    expect(onReset).not.toHaveBeenCalled();
    const confirmed = confirmDownloadedSubjectGroupBackup(
      prepared.pending,
      baseState,
      mathGroup,
      onReset
    );
    expect(confirmed).toEqual({ status: "reset", removedRecords: 10, removedOutcomes: 3 });
    expect(onReset).toHaveBeenCalledOnce();
  });

  it("rejects download confirmation when the section or state no longer matches", async () => {
    const prepared = await backupAndResetSubjectGroup(
      baseState,
      mathGroup,
      true,
      1,
      async () => "download-started",
      () => baseState,
      vi.fn()
    );
    if (prepared.status !== "download-started") throw new Error("Pending backup expected");

    const changed = { ...baseState, updatedAt: baseState.updatedAt + 1 };
    const onReset = vi.fn();
    expect(confirmDownloadedSubjectGroupBackup(prepared.pending, changed, mathGroup, onReset))
      .toEqual({ status: "stale" });
    expect(onReset).not.toHaveBeenCalled();
  });
});
