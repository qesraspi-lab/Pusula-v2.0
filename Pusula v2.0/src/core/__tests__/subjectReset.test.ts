import { describe, expect, it, vi } from "vitest";
import { createDefaultStateV3 } from "../storage";
import {
  backupAndResetSubject,
  confirmDownloadedSubjectBackup
} from "../subjectReset";
import type { SubjectBackupResult } from "../subjectReset";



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
