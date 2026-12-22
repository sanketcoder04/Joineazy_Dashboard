import type { User } from "../types/user.types";
import type { Assignment, Submission } from "../types/assignment.types";
import type { Course } from "../types/course.types";
import type { StudyGroup, GroupAcknowledgement } from "../types/group.types";

import {
  users as seedUsers,
  initialAssignments,
  initialSubmissions,
} from "../data/seedData";

const STORAGE_KEYS = {
  USERS: "joineazy_users",
  COURSES: "joineazy_courses",
  ASSIGNMENTS: "joineazy_assignments",
  SUBMISSIONS: "joineazy_submissions",
  GROUPS: "joineazy_groups",
  ACKNOWLEDGEMENTS: "joineazy_acknowledgements",
  TOKEN: "joineazy_token",
  CURRENT_USER: "joineazy_current_user",
};

export interface StorageData {
  users: User[];
  courses: Course[];
  assignments: Assignment[];
  submissions: Submission[];
  groups: StudyGroup[];
  acknowledgements: GroupAcknowledgement[];
}

const readStorage = <T>(key: string, fallback: T): T => {
  try {
    const value = localStorage.getItem(key);

    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
};

const writeStorage = (key: string, value: unknown): void => {
  localStorage.setItem(key, JSON.stringify(value));
};

export const createId = (): string => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
};

const createInitialCourses = (allUsers: User[]): Course[] => {
  const professors = allUsers.filter((user) => user.role === "ADMIN");
  const students = allUsers
    .filter((user) => user.role === "STUDENT")
    .map((user) => user.id);

  const courseNames = [
    { title: "Java Programming", code: "JAVA101" },
    { title: "Web Development", code: "WEB101" },
    { title: "Database Management", code: "DBMS101" },
    { title: "Software Engineering", code: "SE101" },
  ];

  return professors.map((professor, index) => {
    const courseInfo = courseNames[index % courseNames.length];

    return {
      id: `course-${professor.id}`,
      title: courseInfo.title,
      code: courseInfo.code,
      description: `${courseInfo.title} course`,
      professorId: professor.id,
      studentIds: students,
    };
  });
};

const normalizeAssignments = (
  rawAssignments: unknown[],
  courses: Course[],
): Assignment[] => {
  const firstCourse = courses[0];

  return rawAssignments.map((item, index) => {
    const raw = item as Record<string, unknown>;

    const courseId =
      typeof raw.courseId === "string"
        ? raw.courseId
        : (courses.find((course) => course.professorId === raw.createdBy)?.id ??
          firstCourse?.id ??
          "");

    return {
      id: String(raw.id ?? createId()),
      title: String(raw.title ?? `Assignment ${index + 1}`),
      description: String(raw.description ?? ""),
      dueDate: String(raw.dueDate ?? raw.deadline ?? new Date().toISOString()),
      driveLink: String(raw.driveLink ?? raw.oneDriveLink ?? ""),
      courseId,
      createdBy: String(raw.createdBy ?? ""),
      submissionType: raw.submissionType === "GROUP" ? "GROUP" : "INDIVIDUAL",
      assignedStudentIds: Array.isArray(raw.assignedStudentIds)
        ? raw.assignedStudentIds.map(String)
        : [],
      createdAt: String(raw.createdAt ?? new Date().toISOString()),
      updatedAt: String(raw.updatedAt ?? new Date().toISOString()),
    };
  });
};

const normalizeSubmissions = (
  rawSubmissions: unknown[],
  assignments: Assignment[],
): Submission[] => {
  const existing = rawSubmissions.map((item) => {
    const raw = item as Record<string, unknown>;

    return {
      id: String(raw.id ?? createId()),
      assignmentId: String(raw.assignmentId ?? ""),
      studentId: String(raw.studentId ?? ""),
      status: raw.status === "SUBMITTED" ? "SUBMITTED" : "PENDING",
      submittedAt: typeof raw.submittedAt === "string" ? raw.submittedAt : null,
    } as Submission;
  });

  for (const assignment of assignments) {
    for (const studentId of assignment.assignedStudentIds) {
      const alreadyExists = existing.some(
        (submission) =>
          submission.assignmentId === assignment.id &&
          submission.studentId === studentId,
      );

      if (!alreadyExists) {
        existing.push({
          id: createId(),
          assignmentId: assignment.id,
          studentId,
          status: "PENDING",
          submittedAt: null,
        });
      }
    }
  }

  return existing;
};

export const storageService = {
  getUsers: (): User[] =>
    readStorage<User[]>(STORAGE_KEYS.USERS, seedUsers as User[]),

  setUsers: (value: User[]) => writeStorage(STORAGE_KEYS.USERS, value),

  getCourses: (): Course[] => readStorage<Course[]>(STORAGE_KEYS.COURSES, []),

  setCourses: (value: Course[]) => writeStorage(STORAGE_KEYS.COURSES, value),

  getAssignments: (): Assignment[] =>
    readStorage<Assignment[]>(
      STORAGE_KEYS.ASSIGNMENTS,
      initialAssignments as Assignment[],
    ),

  setAssignments: (value: Assignment[]) =>
    writeStorage(STORAGE_KEYS.ASSIGNMENTS, value),

  getSubmissions: (): Submission[] =>
    readStorage<Submission[]>(
      STORAGE_KEYS.SUBMISSIONS,
      initialSubmissions as Submission[],
    ),

  setSubmissions: (value: Submission[]) =>
    writeStorage(STORAGE_KEYS.SUBMISSIONS, value),

  getGroups: (): StudyGroup[] =>
    readStorage<StudyGroup[]>(STORAGE_KEYS.GROUPS, []),

  setGroups: (value: StudyGroup[]) => writeStorage(STORAGE_KEYS.GROUPS, value),

  getAcknowledgements: (): GroupAcknowledgement[] =>
    readStorage<GroupAcknowledgement[]>(STORAGE_KEYS.ACKNOWLEDGEMENTS, []),

  setAcknowledgements: (value: GroupAcknowledgement[]) =>
    writeStorage(STORAGE_KEYS.ACKNOWLEDGEMENTS, value),

  setCurrentUser: (user: User | null) => {
    if (user) {
      writeStorage(STORAGE_KEYS.CURRENT_USER, user);
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  },

  getCurrentUser: (): User | null =>
    readStorage<User | null>(STORAGE_KEYS.CURRENT_USER, null),

  setToken: (token: string) => localStorage.setItem(STORAGE_KEYS.TOKEN, token),

  getToken: (): string | null => localStorage.getItem(STORAGE_KEYS.TOKEN),

  clearAuth: () => {
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  },
};

export const initializeStorage = (): StorageData => {
  const storedUsers = storageService.getUsers();
  const allUsers = storedUsers.length ? storedUsers : (seedUsers as User[]);

  let courses = storageService.getCourses();

  if (!courses.length) {
    courses = createInitialCourses(allUsers);
  }

  const rawAssignments = storageService.getAssignments();
  const assignments = normalizeAssignments(
    rawAssignments as unknown[],
    courses,
  );

  const rawSubmissions = storageService.getSubmissions();
  const submissions = normalizeSubmissions(
    rawSubmissions as unknown[],
    assignments,
  );

  const groups = storageService.getGroups();
  const acknowledgements = storageService.getAcknowledgements();

  storageService.setUsers(allUsers);
  storageService.setCourses(courses);
  storageService.setAssignments(assignments);
  storageService.setSubmissions(submissions);
  storageService.setGroups(groups);
  storageService.setAcknowledgements(acknowledgements);

  return {
    users: allUsers,
    courses,
    assignments,
    submissions,
    groups,
    acknowledgements,
  };
};
