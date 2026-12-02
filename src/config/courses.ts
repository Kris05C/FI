// Central config for course categories and levels.
// Import from here instead of hardcoding strings in pages.

export const COURSE_CATEGORIES = [
  { label: "All Topics", value: "all" },
  { label: "Artificial Intelligence", value: "Artificial Intelligence" },
  { label: "Cloud & DevOps", value: "Cloud & DevOps" },
  { label: "Frontend Engineering", value: "Frontend Engineering" },
  { label: "Data Engineering", value: "Data Engineering" },
  { label: "Cybersecurity", value: "Cybersecurity" },
  { label: "Mobile Development", value: "Mobile Development" },
  { label: "Backend Systems", value: "Backend Systems" },
] as const;

export const COURSE_LEVELS = [
  { label: "All Levels", value: "all" },
  { label: "Beginner", value: "BEGINNER" },
  { label: "Intermediate", value: "INTERMEDIATE" },
  { label: "Advanced", value: "ADVANCED" },
  { label: "Professional", value: "PROFESSIONAL" },
] as const;

export type CourseLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "PROFESSIONAL";
export type CourseCategory =
  | "Artificial Intelligence"
  | "Cloud & DevOps"
  | "Frontend Engineering"
  | "Data Engineering"
  | "Cybersecurity"
  | "Mobile Development"
  | "Backend Systems";
