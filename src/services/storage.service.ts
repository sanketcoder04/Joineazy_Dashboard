import type { User } from "../types/user.types";
import type {
  Assignment,
  Submission,
} from "../types/assignment.types";
import {
  users,
  initialAssignments,
  initialSubmissions,
} from "../data/seedData";

const KEYS = {
  USERS: "users",
  ASSIGNMENTS: "assignments",
  SUBMISSIONS: "submissions",
  CURRENT_USER: "current_user",
};

function readData<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);

    return value ? JSON.parse(value) as T : fallback;
  } catch {
    return fallback;
  }
}

function writeData<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export const initializeStorage = () => {
  if (!localStorage.getItem(KEYS.USERS)) {
    writeData(KEYS.USERS, users);
  }

  if (!localStorage.getItem(KEYS.ASSIGNMENTS)) {
    writeData(KEYS.ASSIGNMENTS, initialAssignments);
  }

  if (!localStorage.getItem(KEYS.SUBMISSIONS)) {
    writeData(KEYS.SUBMISSIONS, [
      ...initialSubmissions,
      ...initialAssignments.flatMap((assignment) =>
        assignment.assignedStudentIds
          .filter(
            (studentId) =>
              !initialSubmissions.some(
                (submission) =>
                  submission.assignmentId === assignment.id &&
                  submission.studentId === studentId
              )
          )
          .map((studentId) => ({
            id: crypto.randomUUID(),
            assignmentId: assignment.id,
            studentId,
            status: "PENDING" as const,
            submittedAt: null,
          }))
      ),
    ]);
  }
};

export const storageService = {
  getUsers: (): User[] =>
    readData(KEYS.USERS, []),

  getAssignments: (): Assignment[] =>
    readData(KEYS.ASSIGNMENTS, []),

  saveAssignments: (data: Assignment[]) =>
    writeData(KEYS.ASSIGNMENTS, data),

  getSubmissions: (): Submission[] =>
    readData(KEYS.SUBMISSIONS, []),

  saveSubmissions: (data: Submission[]) =>
    writeData(KEYS.SUBMISSIONS, data),

  getCurrentUser: (): string | null =>
    readData<string | null>(KEYS.CURRENT_USER, null),

  saveCurrentUser: (userId: string | null) => {
    if (userId) {
      writeData(KEYS.CURRENT_USER, userId);
    } else {
      localStorage.removeItem(KEYS.CURRENT_USER);
    }
  },
};
