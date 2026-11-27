import { Kademe, TeacherMode, TimetableCell } from "./schema";

export interface ProgramTemplate {
  id: string;
  kademe: Kademe;
  mode: TeacherMode;
  slotsPerDay: number;
  title: string;
  summary: string;
  timetable: (TimetableCell | null)[][];
}

export const SUBJECT_CATALOG_BY_KADEME: Record<Kademe, string[]> = {
  ilkokul: [
    "Türkçe",
    "Matematik",
    "Hayat Bilgisi",
    "Fen Bilimleri",
    "Sosyal Bilgiler",
    "İngilizce",
    "Din Kültürü ve Ahlak Bilgisi",
    "İnsan Hakları, Yurttaşlık ve Demokrasi",
    "Trafik Güvenliği",
    "Oyun ve Fiziki Etkinlikler",
    "Görsel Sanatlar",
    "Müzik",
    "Serbest Etkinlikler"
  ],
  ortaokul: [
    "Türkçe",
    "Matematik",
    "Fen Bilimleri",
    "Sosyal Bilgiler",
    "T.C. İnkılap Tarihi ve Atatürkçülük",
    "İngilizce",
    "Din Kültürü ve Ahlak Bilgisi",
    "Bilişim Teknolojileri ve Yazılım",
    "Teknoloji ve Tasarım",
    "Görsel Sanatlar",
    "Müzik",
    "Beden Eğitimi ve Spor",
    "Peygamberimizin Hayatı",
    "Kur'an-ı Kerim",
    "Rehberlik ve Kariyer Planlama",
    "Seçmeli Ders"
  ],
  lise: [
    "Türk Dili ve Edebiyatı",
    "Matematik",
    "Fizik",
    "Kimya",
    "Biyoloji",
    "Tarih",
    "T.C. İnkılap Tarihi ve Atatürkçülük",
    "Coğrafya",
    "Felsefe",
    "İngilizce",
    "Almanca",
    "Din Kültürü ve Ahlak Bilgisi",
    "Beden Eğitimi ve Spor",
    "Görsel Sanatlar / Müzik",
    "Bilişim Teknolojileri",
    "Sağlık Bilgisi ve Trafik Kültürü",
    "Rehberlik ve Yönlendirme",
    "Seçmeli Ders"
  ]
};


/**
 * Grade-specific course pools.
 * Grades 1–8 follow the MEB primary/lower-secondary weekly schedule.
 * Grades 9–12 use the 2025 Anadolu Lisesi schedule as a general-high-school
 * baseline; school-type-specific and elective courses remain user-addable.
 */
export const SUBJECT_CATALOG_BY_GRADE: Record<number, string[]> = {
  1: ["Türkçe", "Matematik", "Hayat Bilgisi", "Beden Eğitimi ve Oyun", "Görsel Sanatlar", "Müzik", "Serbest Etkinlikler"],
  2: ["Türkçe", "Matematik", "Hayat Bilgisi", "Yabancı Dil", "Beden Eğitimi ve Oyun", "Görsel Sanatlar", "Müzik", "Serbest Etkinlikler"],
  3: ["Türkçe", "Matematik", "Hayat Bilgisi", "Fen Bilimleri", "Yabancı Dil", "Beden Eğitimi ve Oyun", "Görsel Sanatlar", "Müzik", "Serbest Etkinlikler"],
  4: ["Türkçe", "Matematik", "Fen Bilimleri", "Sosyal Bilgiler", "Yabancı Dil", "Din Kültürü ve Ahlak Bilgisi", "Beden Eğitimi ve Oyun", "Görsel Sanatlar", "Müzik", "İnsan Hakları, Yurttaşlık ve Demokrasi", "Trafik Güvenliği"],
  5: ["Türkçe", "Matematik", "Fen Bilimleri", "Sosyal Bilgiler", "Yabancı Dil", "Din Kültürü ve Ahlak Bilgisi", "Beden Eğitimi ve Spor", "Görsel Sanatlar", "Müzik", "Bilişim Teknolojileri ve Yazılım", "Robotik Kodlama", "Proje Tasarımı ve Uygulamaları", "Kur'an-ı Kerim", "Peygamberimizin Hayatı", "Temel Dinî Bilgiler", "Görgü Kuralları ve Nezaket", "Okuma Becerileri", "Yazarlık ve Yazma Becerileri"],
  6: ["Türkçe", "Matematik", "Fen Bilimleri", "Sosyal Bilgiler", "Yabancı Dil", "Din Kültürü ve Ahlak Bilgisi", "Beden Eğitimi ve Spor", "Görsel Sanatlar", "Müzik", "Bilişim Teknolojileri ve Yazılım", "Robotik Kodlama", "Proje Tasarımı ve Uygulamaları", "Medya Okuryazarlığı", "Afet Bilinci", "Yapay Zekâ Uygulamaları", "Kur'an-ı Kerim", "Peygamberimizin Hayatı", "Temel Dinî Bilgiler", "Görgü Kuralları ve Nezaket", "Okuma Becerileri", "Yazarlık ve Yazma Becerileri"],
  7: ["Türkçe", "Matematik", "Fen Bilimleri", "Sosyal Bilgiler", "Yabancı Dil", "Din Kültürü ve Ahlak Bilgisi", "Beden Eğitimi ve Spor", "Görsel Sanatlar", "Müzik", "Teknoloji ve Tasarım", "Yapay Zekâ Uygulamaları", "Medya Okuryazarlığı", "Afet Bilinci", "Proje Tasarımı ve Uygulamaları", "Kur'an-ı Kerim", "Peygamberimizin Hayatı", "Temel Dinî Bilgiler", "Görgü Kuralları ve Nezaket", "Düşünme Eğitimi", "Yazarlık ve Yazma Becerileri"],
  8: ["Türkçe", "Matematik", "Fen Bilimleri", "T.C. İnkılap Tarihi ve Atatürkçülük", "Yabancı Dil", "Din Kültürü ve Ahlak Bilgisi", "Beden Eğitimi ve Spor", "Görsel Sanatlar", "Müzik", "Teknoloji ve Tasarım", "Yapay Zekâ Uygulamaları", "Medya Okuryazarlığı", "Afet Bilinci", "Proje Tasarımı ve Uygulamaları", "Kur'an-ı Kerim", "Peygamberimizin Hayatı", "Temel Dinî Bilgiler", "Görgü Kuralları ve Nezaket", "Düşünme Eğitimi", "Yazarlık ve Yazma Becerileri"],
  9: ["Türk Dili ve Edebiyatı", "Din Kültürü ve Ahlak Bilgisi", "Tarih", "Coğrafya", "Matematik", "Fizik", "Kimya", "Biyoloji", "Birinci Yabancı Dil", "Beden Eğitimi ve Spor", "Görsel Sanatlar/Müzik", "Sağlık Bilgisi ve Trafik Kültürü", "Bilişim Teknolojileri ve Yazılım", "Seçmeli Matematik", "Seçmeli İkinci Yabancı Dil", "Osmanlı Türkçesi", "Kur'an-ı Kerim", "Peygamberimizin Hayatı", "Adabımuaşeret", "Rehberlik ve Yönlendirme"],
  10: ["Türk Dili ve Edebiyatı", "Din Kültürü ve Ahlak Bilgisi", "Tarih", "Coğrafya", "Matematik", "Fizik", "Kimya", "Biyoloji", "Felsefe", "Birinci Yabancı Dil", "Beden Eğitimi ve Spor", "Görsel Sanatlar/Müzik", "Bilişim Teknolojileri ve Yazılım", "Seçmeli Matematik", "Seçmeli İkinci Yabancı Dil", "Osmanlı Türkçesi", "Kur'an-ı Kerim", "Peygamberimizin Hayatı", "Adabımuaşeret", "Rehberlik ve Yönlendirme"],
  11: ["Türk Dili ve Edebiyatı", "Din Kültürü ve Ahlak Bilgisi", "Tarih", "Felsefe", "Birinci Yabancı Dil", "Beden Eğitimi ve Spor", "Görsel Sanatlar/Müzik", "Seçmeli Matematik", "Temel Matematik", "Seçmeli Fizik", "Seçmeli Kimya", "Seçmeli Biyoloji", "Seçmeli Tarih", "Seçmeli Coğrafya", "Psikoloji", "Sosyoloji", "Mantık", "Çağdaş Türk ve Dünya Tarihi", "Kur'an-ı Kerim", "Peygamberimizin Hayatı", "Rehberlik ve Yönlendirme"],
  12: ["Türk Dili ve Edebiyatı", "Din Kültürü ve Ahlak Bilgisi", "T.C. İnkılap Tarihi ve Atatürkçülük", "Birinci Yabancı Dil", "Seçmeli Matematik", "Temel Matematik", "Seçmeli Fizik", "Seçmeli Kimya", "Seçmeli Biyoloji", "Seçmeli Türk Dili ve Edebiyatı", "Seçmeli Tarih", "Seçmeli Coğrafya", "Çağdaş Türk ve Dünya Tarihi", "Psikoloji", "Sosyoloji", "Mantık", "Kur'an-ı Kerim", "Peygamberimizin Hayatı", "Rehberlik ve Yönlendirme"]
};

export function getGradeSubjects(
  grade: number,
  customByGrade?: Partial<Record<number, string[]>>
): string[] {
  const custom = customByGrade?.[grade];
  return Array.isArray(custom) ? custom : (SUBJECT_CATALOG_BY_GRADE[grade] || []);
}

export function gradeFromSection(section?: string): number | undefined {
  if (!section) return undefined;
  const match = /^\\s*(1[0-2]|[1-9])\\s*\\//.exec(section);
  return match ? Number(match[1]) : undefined;
}

export function getKademeSubjects(
  kademe: Kademe,
  customCatalog?: Partial<Record<Kademe, string[]>>
): string[] {
  const custom = customCatalog?.[kademe];
  if (Array.isArray(custom)) return custom;
  return SUBJECT_CATALOG_BY_KADEME[kademe] || SUBJECT_CATALOG_BY_KADEME.ilkokul;
}

const c = (subject: string, section?: string): TimetableCell =>
  section ? { subject, section } : { subject };

export const PROGRAM_TEMPLATES: ProgramTemplate[] = [
  {
    id: "ilkokul-1",
    kademe: "ilkokul",
    mode: "sinif",
    slotsPerDay: 6,
    title: "İlkokul 1. Sınıf (30 Saat)",
    summary: "Türkçe 10 · Mat 5 · Hayat Bilgisi 4 · Oyun 5 · Görsel 1 · Müzik 1 · Serbest 4",
    timetable: [
      [c("Türkçe"), c("Türkçe"), c("Matematik"), c("Hayat Bilgisi"), c("Oyun ve Fiziki Etkinlikler"), c("Serbest Etkinlikler")],
      [c("Türkçe"), c("Türkçe"), c("Matematik"), c("Hayat Bilgisi"), c("Görsel Sanatlar"), c("Oyun ve Fiziki Etkinlikler")],
      [c("Türkçe"), c("Türkçe"), c("Matematik"), c("Hayat Bilgisi"), c("Oyun ve Fiziki Etkinlikler"), c("Serbest Etkinlikler")],
      [c("Türkçe"), c("Türkçe"), c("Matematik"), c("Hayat Bilgisi"), c("Müzik"), c("Serbest Etkinlikler")],
      [c("Türkçe"), c("Türkçe"), c("Matematik"), c("Oyun ve Fiziki Etkinlikler"), c("Oyun ve Fiziki Etkinlikler"), c("Serbest Etkinlikler")]
    ]
  },
  {
    id: "ilkokul-2",
    kademe: "ilkokul",
    mode: "sinif",
    slotsPerDay: 6,
    title: "İlkokul 2. Sınıf (30 Saat)",
    summary: "Türkçe 10 · Mat 5 · Hayat Bilgisi 4 · İngilizce 2 · Oyun 5 · Görsel 1 · Müzik 1 · Serbest 2",
    timetable: [
      [c("Türkçe"), c("Türkçe"), c("Matematik"), c("Hayat Bilgisi"), c("İngilizce"), c("Oyun ve Fiziki Etkinlikler")],
      [c("Türkçe"), c("Türkçe"), c("Matematik"), c("Hayat Bilgisi"), c("Görsel Sanatlar"), c("Oyun ve Fiziki Etkinlikler")],
      [c("Türkçe"), c("Türkçe"), c("Matematik"), c("Hayat Bilgisi"), c("Oyun ve Fiziki Etkinlikler"), c("Serbest Etkinlikler")],
      [c("Türkçe"), c("Türkçe"), c("Matematik"), c("Hayat Bilgisi"), c("İngilizce"), c("Müzik")],
      [c("Türkçe"), c("Türkçe"), c("Matematik"), c("Oyun ve Fiziki Etkinlikler"), c("Oyun ve Fiziki Etkinlikler"), c("Serbest Etkinlikler")]
    ]
  },
  {
    id: "ilkokul-3",
    kademe: "ilkokul",
    mode: "sinif",
    slotsPerDay: 6,
    title: "İlkokul 3. Sınıf (30 Saat)",
    summary: "Türkçe 8 · Mat 5 · Hayat Bilgisi 3 · Fen 3 · İngilizce 2 · Oyun 5 · Görsel 1 · Müzik 1 · Serbest 2",
    timetable: [
      [c("Türkçe"), c("Türkçe"), c("Matematik"), c("Hayat Bilgisi"), c("İngilizce"), c("Oyun ve Fiziki Etkinlikler")],
      [c("Türkçe"), c("Matematik"), c("Fen Bilimleri"), c("Hayat Bilgisi"), c("Görsel Sanatlar"), c("Oyun ve Fiziki Etkinlikler")],
      [c("Türkçe"), c("Türkçe"), c("Matematik"), c("Fen Bilimleri"), c("Oyun ve Fiziki Etkinlikler"), c("Serbest Etkinlikler")],
      [c("Türkçe"), c("Matematik"), c("Hayat Bilgisi"), c("İngilizce"), c("Müzik"), c("Oyun ve Fiziki Etkinlikler")],
      [c("Türkçe"), c("Türkçe"), c("Matematik"), c("Fen Bilimleri"), c("Oyun ve Fiziki Etkinlikler"), c("Serbest Etkinlikler")]
    ]
  },
  {
    id: "ilkokul-4",
    kademe: "ilkokul",
    mode: "sinif",
    slotsPerDay: 6,
    title: "İlkokul 4. Sınıf (30 Saat)",
    summary: "Türkçe 8 · Mat 5 · Fen 3 · Sosyal 3 · İng 2 · Din 2 · İHD 2 · Oyun 2 · Müzik 1 · Görsel 1 · Trafik 1",
    timetable: [
      [c("Fen Bilimleri"), c("Türkçe"), c("İngilizce"), c("İngilizce"), c("Matematik"), c("Müzik")],
      [c("Sosyal Bilgiler"), c("Türkçe"), c("Türkçe"), c("Matematik"), c("İnsan Hakları, Yurttaşlık ve Demokrasi"), c("Görsel Sanatlar")],
      [c("Sosyal Bilgiler"), c("Fen Bilimleri"), c("Türkçe"), c("Matematik"), c("Türkçe"), c("Oyun ve Fiziki Etkinlikler")],
      [c("Fen Bilimleri"), c("Türkçe"), c("Din Kültürü ve Ahlak Bilgisi"), c("Din Kültürü ve Ahlak Bilgisi"), c("Matematik"), c("İnsan Hakları, Yurttaşlık ve Demokrasi")],
      [c("Sosyal Bilgiler"), c("Türkçe"), c("Türkçe"), c("Matematik"), c("Trafik Güvenliği"), c("Oyun ve Fiziki Etkinlikler")]
    ]
  },
  {
    id: "ortaokul-brans-ornek",
    kademe: "ortaokul",
    mode: "brans",
    slotsPerDay: 7,
    title: "Ortaokul Branş (7 Saat/Gün · 5–8. Sınıf)",
    summary: "5–8. sınıflarda farklı şubelere giren branş öğretmenleri için başlangıç programı",
    timetable: [
      [c("Matematik", "5/A"), c("Matematik", "5/A"), null, c("Matematik", "6/B"), c("Matematik", "6/B"), c("Matematik", "7/A"), null],
      [c("Matematik", "7/A"), c("Matematik", "7/A"), c("Matematik", "8/A"), c("Matematik", "8/A"), null, c("Matematik", "5/B"), c("Matematik", "5/B")],
      [c("Matematik", "6/B"), c("Matematik", "6/B"), c("Matematik", "5/A"), c("Matematik", "5/A"), null, c("Matematik", "8/A"), null],
      [c("Matematik", "5/B"), c("Matematik", "5/B"), c("Matematik", "7/A"), c("Matematik", "7/A"), c("Matematik", "6/B"), null, null],
      [c("Matematik", "8/A"), c("Matematik", "8/A"), c("Matematik", "5/A"), c("Matematik", "5/B"), null, null, null]
    ]
  },
  {
    id: "ortaokul-sinif-5",
    kademe: "ortaokul",
    mode: "sinif",
    slotsPerDay: 7,
    title: "Ortaokul 5–6. Sınıf Örnek Program (35 Saat)",
    summary: "Türkçe · Matematik · Fen · Sosyal · İngilizce · Din Kültürü · Bilişim · Görsel · Müzik · Beden",
    timetable: [
      [c("Türkçe"), c("Türkçe"), c("Matematik"), c("Matematik"), c("Sosyal Bilgiler"), c("Beden Eğitimi ve Spor"), c("Beden Eğitimi ve Spor")],
      [c("Fen Bilimleri"), c("Fen Bilimleri"), c("Türkçe"), c("İngilizce"), c("İngilizce"), c("Bilişim Teknolojileri ve Yazılım"), c("Bilişim Teknolojileri ve Yazılım")],
      [c("Matematik"), c("Matematik"), c("Sosyal Bilgiler"), c("Sosyal Bilgiler"), c("Din Kültürü ve Ahlak Bilgisi"), c("Din Kültürü ve Ahlak Bilgisi"), c("Görsel Sanatlar")],
      [c("Türkçe"), c("Türkçe"), c("Fen Bilimleri"), c("Fen Bilimleri"), c("İngilizce"), c("Müzik"), c("Rehberlik ve Kariyer Planlama")],
      [c("Türkçe"), c("Türkçe"), c("Matematik"), c("Seçmeli Ders"), c("Seçmeli Ders"), c("Seçmeli Ders"), c("Seçmeli Ders")]
    ]
  },
  {
    id: "lise-brans-ornek",
    kademe: "lise",
    mode: "brans",
    slotsPerDay: 8,
    title: "Lise Branş (8 Saat/Gün · 9–12. Sınıf)",
    summary: "Anadolu / Fen / Meslek lisesinde birden çok sınıf düzeyine giren öğretmenler için şablon",
    timetable: [
      [c("Türk Dili ve Edebiyatı", "9/A"), c("Türk Dili ve Edebiyatı", "9/A"), c("Türk Dili ve Edebiyatı", "10/B"), c("Türk Dili ve Edebiyatı", "10/B"), null, c("Türk Dili ve Edebiyatı", "11/A"), c("Türk Dili ve Edebiyatı", "11/A"), null],
      [c("Türk Dili ve Edebiyatı", "12/A"), c("Türk Dili ve Edebiyatı", "12/A"), null, c("Türk Dili ve Edebiyatı", "9/B"), c("Türk Dili ve Edebiyatı", "9/B"), c("Türk Dili ve Edebiyatı", "10/B"), c("Türk Dili ve Edebiyatı", "10/B"), null],
      [c("Türk Dili ve Edebiyatı", "9/A"), c("Türk Dili ve Edebiyatı", "9/A"), c("Türk Dili ve Edebiyatı", "11/A"), c("Türk Dili ve Edebiyatı", "11/A"), c("Türk Dili ve Edebiyatı", "12/A"), c("Türk Dili ve Edebiyatı", "12/A"), null, null],
      [c("Türk Dili ve Edebiyatı", "9/B"), c("Türk Dili ve Edebiyatı", "9/B"), c("Türk Dili ve Edebiyatı", "9/A"), null, c("Türk Dili ve Edebiyatı", "10/B"), c("Türk Dili ve Edebiyatı", "11/A"), null, null],
      [c("Türk Dili ve Edebiyatı", "12/A"), null, c("Türk Dili ve Edebiyatı", "9/B"), c("Türk Dili ve Edebiyatı", "9/B"), null, null, null, null]
    ]
  },
  {
    id: "lise-sayisal-9",
    kademe: "lise",
    mode: "sinif",
    slotsPerDay: 8,
    title: "Lise 9–10. Sınıf Örnek Program (40 Saat)",
    summary: "Türk Dili ve Edebiyatı · Matematik · Fizik · Kimya · Biyoloji · Tarih · Coğrafya · İngilizce · Din",
    timetable: [
      [c("Türk Dili ve Edebiyatı"), c("Türk Dili ve Edebiyatı"), c("Matematik"), c("Matematik"), c("Fizik"), c("Fizik"), c("İngilizce"), c("İngilizce")],
      [c("Kimya"), c("Kimya"), c("Matematik"), c("Matematik"), c("Tarih"), c("Tarih"), c("Beden Eğitimi ve Spor"), c("Beden Eğitimi ve Spor")],
      [c("Türk Dili ve Edebiyatı"), c("Türk Dili ve Edebiyatı"), c("Biyoloji"), c("Biyoloji"), c("Coğrafya"), c("Coğrafya"), c("Almanca"), c("Almanca")],
      [c("Matematik"), c("Matematik"), c("Türk Dili ve Edebiyatı"), c("Din Kültürü ve Ahlak Bilgisi"), c("Din Kültürü ve Ahlak Bilgisi"), c("İngilizce"), c("İngilizce"), c("Görsel Sanatlar / Müzik")],
      [c("Bilişim Teknolojileri"), c("Bilişim Teknolojileri"), c("Sağlık Bilgisi ve Trafik Kültürü"), c("Rehberlik ve Yönlendirme"), c("Seçmeli Ders"), c("Seçmeli Ders"), c("Seçmeli Ders"), c("Seçmeli Ders")]
    ]
  }
];

export const UNIVERSAL_CODE_REGEX =
  /^((?:(?:[A-ZÇĞİÖŞÜ][A-Za-zçğıöşüÇĞIİÖŞÜ]{0,4}\.){1,3}\d+(?:\.[A-Za-z0-9ÇĞIİÖŞÜçğıöşü]+)+\.?|[A-ZÇĞİÖŞÜ][A-Za-zçğıöşüÇĞIİÖŞÜ]{0,4}\d+(?:\.[A-Za-z0-9ÇĞIİÖŞÜçğıöşü]+)+\.?|[1-9]\d?(?:\.\d{1,2}){2,}\.?))(?:\s+|$)/;