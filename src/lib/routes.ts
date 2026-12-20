import type { Locale } from "@/i18n/config";
import type { AreaRole, Role } from "./roles";

export type TeacherPage =
  | "kindergarten"
  | "school"
  | "university"
  | "imo"
  | "sat"
  | "certificate"
  | "games"
  | "library"
  | "classes";

/** A page of a role area (teacher or student): the teacher pages plus the student's problem practice. */
export type AreaPage = TeacherPage | "practice";

/** App URLs in one place, so links and pages cannot drift apart. */
export const routes = {
  home: (locale: Locale) => `/${locale}`,
  about: (locale: Locale) => `/${locale}/about`,
  news: (locale: Locale) => `/${locale}/news`,
  contact: (locale: Locale) => `/${locale}/contact`,
  /** Learning materials: the kindergarten, school and university levels. */
  materials: (locale: Locale) => `/${locale}/materials`,
  /** Diagnostics and assessment: the national certificate by default, `certificate(l, "sat")` and `certificate(l, "imo")`. */
  certificate: (locale: Locale, ...parts: string[]) => [`/${locale}/certificate`, ...parts].join("/"),
  /** Every game: `games(l)`, or one game's topics: `games(l, 5, "star")`. */
  games: (locale: Locale, ...parts: (string | number)[]) => [`/${locale}/games`, ...parts].join("/"),
  school: (locale: Locale) => `/${locale}/school`,
  university: (locale: Locale) => `/${locale}/university`,
  login: (locale: Locale) => `/${locale}/login`,
  signup: (locale: Locale) => `/${locale}/signup`,
  role: (locale: Locale, role: Role) => `/${locale}/${role}`,
  profile: (locale: Locale, role: Role) => `/${locale}/${role}/profile`,
  settings: (locale: Locale, role: Role) => `/${locale}/${role}/settings`,
  /** Teacher area pages: the dashboard is `role(locale, "teacher")`. */
  teacher: (locale: Locale, page: TeacherPage) => `/${locale}/teacher/${page}`,
  /** A grade, topic or topic page inside the teacher area: `teacherSchool(l, 5, "recall", "games")`. */
  teacherSchool: (locale: Locale, ...parts: (string | number)[]) =>
    [`/${locale}/teacher/school`, ...parts].join("/"),
  /** A page of the teacher or student area: `area(l, "student", "practice")`. */
  area: (locale: Locale, role: AreaRole, page: AreaPage) => `/${locale}/${role}/${page}`,
  /** A grade, topic or topic page inside a role area: `areaSchool(l, "student", 5, "recall", "games")`. */
  areaSchool: (locale: Locale, role: AreaRole, ...parts: (string | number)[]) =>
    [`/${locale}/${role}/school`, ...parts].join("/"),
};
