import { describe, expect, it } from "vitest";
import { clearSubjectAcrossWeeks, clearSubjectForWeek } from "../subjectReset";
import { LessonUnitGroup, PusulaStateV3 } from "../schema";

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
