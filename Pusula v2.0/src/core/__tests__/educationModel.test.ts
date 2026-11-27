import { describe, expect, it } from "vitest";
import {
  createCatalogScope,
  getCatalogScopeKey,
  getSectionProgressScopeKey,
  validateEducationAssignment
} from "../educationModel";
import type { EducationAssignment } from "../educationModel";

const middleA: EducationAssignment = {
  stage: "ortaokul",
  grade: 7,
  subject: "Matematik",
  section: "7/A",
  schoolYear: "2026-2027"
};

describe("stage-specific education contexts", () => {
  it("assigns the class-teacher model only to primary school", () => {
    expect(validateEducationAssignment({
      stage: "ilkokul", grade: 3, subject: "Türkçe", section: "A", schoolYear: "2026-2027"
    })).toMatchObject({ valid: true, teacherModel: "class-teacher" });
    expect(validateEducationAssignment(middleA)).toMatchObject({
      valid: true, teacherModel: "branch-teacher"
    });
  });

  it("rejects grade numbers outside the selected stage", () => {
    expect(validateEducationAssignment({ ...middleA, grade: 4 }).valid).toBe(false);
    expect(validateEducationAssignment({ ...middleA, grade: 9 }).valid).toBe(false);
  });

  it("requires school type and program before creating a high-school catalog", () => {
    const incomplete: EducationAssignment = {
      stage: "lise", grade: 9, subject: "Matematik", section: "9/A", schoolYear: "2026-2027"
    };
    expect(createCatalogScope(incomplete)).toBeNull();
    expect(createCatalogScope({
      ...incomplete, schoolType: "Anadolu Lisesi", program: "Anadolu Programı"
    })).not.toBeNull();
  });

  it("shares catalog identity across parallel sections but separates progress", () => {
    const scopeA = createCatalogScope(middleA)!;
    const scopeB = createCatalogScope({ ...middleA, section: "7/B" })!;
    expect(getCatalogScopeKey(scopeA)).toBe(getCatalogScopeKey(scopeB));
    expect(getSectionProgressScopeKey(scopeA, "7/A"))
      .not.toBe(getSectionProgressScopeKey(scopeB, "7/B"));
  });

  it("isolates catalogs by stage, grade, subject, school year, school type and program", () => {
    const base = createCatalogScope({
      stage: "lise", grade: 9, subject: "Matematik", section: "9/A",
      schoolYear: "2026-2027", schoolType: "Anadolu Lisesi", program: "Anadolu Programı"
    })!;
    const changedType = createCatalogScope({
      stage: "lise", grade: 9, subject: "Matematik", section: "9/A",
      schoolYear: "2026-2027", schoolType: "Fen Lisesi", program: "Fen Programı"
    })!;
    const changedYear = createCatalogScope({
      stage: "lise", grade: 9, subject: "Matematik", section: "9/A",
      schoolYear: "2027-2028", schoolType: "Anadolu Lisesi", program: "Anadolu Programı"
    })!;
    expect(getCatalogScopeKey(base)).not.toBe(getCatalogScopeKey(changedType));
    expect(getCatalogScopeKey(base)).not.toBe(getCatalogScopeKey(changedYear));
  });

  it("rejects invalid school-year values and stage-inappropriate program fields", () => {
    expect(validateEducationAssignment({ ...middleA, schoolYear: "2026" }).valid).toBe(false);
    expect(validateEducationAssignment({
      ...middleA, schoolType: "Anadolu Lisesi", program: "Anadolu Programı"
    }).valid).toBe(false);
  });
});
