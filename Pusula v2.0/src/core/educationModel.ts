/**
 * Stage-specific education context primitives.
 *
 * This module is intentionally additive: the running application still reads
 * and writes PusulaStateV3 until a separately reviewed migration is implemented.
 */

export type EducationStage = "ilkokul" | "ortaokul" | "lise";
export type TeacherModel = "class-teacher" | "branch-teacher";

export interface EducationAssignment {
  stage: EducationStage;
  grade: number;
  subject: string;
  section: string;
  schoolYear: string;
  /** Required for high-school catalog identity; e.g. Anadolu Lisesi, Fen Lisesi. */
  schoolType?: string;
  /** Required for high-school catalog identity; e.g. Anadolu Programı. */
  program?: string;
}

export interface CatalogScope {
  stage: EducationStage;
  grade: number;
  subject: string;
  schoolYear: string;
  schoolType?: string;
  program?: string;
}

export interface AssignmentValidation {
  valid: boolean;
  errors: string[];
  teacherModel: TeacherModel;
}

const STAGE_GRADES: Record<EducationStage, readonly [number, number]> = {
  ilkokul: [1, 4],
  ortaokul: [5, 8],
  lise: [9, 12]
};

function normalized(value: string): string {
  return value.trim().toLocaleLowerCase("tr-TR").replace(/\\s+/g, " ");
}

function validSchoolYear(value: string): boolean {
  const match = /^(20\\d{2})-(20\\d{2})$/.exec(value.trim());
  return Boolean(match && Number(match[2]) === Number(match[1]) + 1);
}

/**
 * Enforces the different grade ranges and catalog dimensions of each stage.
 * Primary teachers are class teachers; middle/high-school teachers are branch
 * teachers. High-school catalog identity cannot be built without school type
 * and program, preventing accidental reuse of an Anadolu catalog elsewhere.
 */
export function validateEducationAssignment(
  assignment: EducationAssignment
): AssignmentValidation {
  const errors: string[] = [];
  const range = STAGE_GRADES[assignment.stage];

  if (!range || !Number.isInteger(assignment.grade) ||
      assignment.grade < range[0] || assignment.grade > range[1]) {
    errors.push("Sınıf düzeyi seçilen eğitim kademesiyle uyuşmuyor.");
  }
  if (!assignment.subject.trim()) errors.push("Ders alanı boş olamaz.");
  if (!assignment.section.trim()) errors.push("Şube alanı boş olamaz.");
  if (!validSchoolYear(assignment.schoolYear)) {
    errors.push("Öğretim yılı YYYY-YYYY biçiminde ve ardışık yıllardan oluşmalı.");
  }

  if (assignment.stage === "lise") {
    if (!assignment.schoolType?.trim()) errors.push("Lise kataloğu için okul türü zorunludur.");
    if (!assignment.program?.trim()) errors.push("Lise kataloğu için program zorunludur.");
  } else if (assignment.schoolType?.trim() || assignment.program?.trim()) {
    errors.push("Okul türü ve program boyutları yalnızca lise kataloğunda kullanılabilir.");
  }

  return {
    valid: errors.length === 0,
    errors,
    teacherModel: assignment.stage === "ilkokul" ? "class-teacher" : "branch-teacher"
  };
}

/**
 * Returns a section-independent catalog scope. Parallel sections at the same
 * stage/grade/branch/program/year therefore resolve to the same catalog.
 */
export function createCatalogScope(assignment: EducationAssignment): CatalogScope | null {
  if (!validateEducationAssignment(assignment).valid) return null;
  return {
    stage: assignment.stage,
    grade: assignment.grade,
    subject: assignment.subject.trim(),
    schoolYear: assignment.schoolYear.trim(),
    ...(assignment.stage === "lise"
      ? {
          schoolType: assignment.schoolType!.trim(),
          program: assignment.program!.trim()
        }
      : {})
  };
}

/** Stable key for shared catalog content; section is deliberately excluded. */
export function getCatalogScopeKey(scope: CatalogScope): string {
  return JSON.stringify([
    scope.stage,
    scope.grade,
    normalized(scope.subject),
    scope.schoolYear.trim(),
    normalized(scope.schoolType ?? ""),
    normalized(scope.program ?? "")
  ]);
}

/**
 * Stable key for progress owned by one section. The catalog scope is embedded
 * so that changing stage, grade, subject, year, or high-school program cannot
 * overwrite another context's progress.
 */
export function getSectionProgressScopeKey(
  scope: CatalogScope,
  section: string
): string {
  return JSON.stringify([getCatalogScopeKey(scope), normalized(section)]);
}
