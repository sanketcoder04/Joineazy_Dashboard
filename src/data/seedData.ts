import type { User } from "../types/user.types";
import type {
  Assignment,
  Submission,
} from "../types/assignment.types";

export const users: User[] = [
  {
    id: "admin-1",
    name: "Professor John",
    email: "admin1@gmail.com",
    role: "ADMIN",
  },
  {
    id: "admin-2",
    name: "Professor Sarah",
    email: "admin2@gmail.com",
    role: "ADMIN",
  },
  {
    id: "student-1",
    name: "Rahul Sharma",
    email: "student1@gmail.com",
    role: "STUDENT",
  },
  {
    id: "student-2",
    name: "Priya Das",
    email: "student2@gmail.com",
    role: "STUDENT",
  },
  {
    id: "student-3",
    name: "Amit Roy",
    email: "student3@gmail.com",
    role: "STUDENT",
  },
  {
    id: "student-4",
    name: "Sneha Gupta",
    email: "student4@gmail.com",
    role: "STUDENT",
  },
  {
    id: "student-5",
    name: "Arjun Singh",
    email: "student5@gmail.com",
    role: "STUDENT",
  },
];

const allStudentIds = users
  .filter((user) => user.role === "STUDENT")
  .map((user) => user.id);

export const initialAssignments: Assignment[] = [
  {
    id: "assignment-1",
    title: "Java Programming Fundamentals",
    description: "Complete the Java fundamentals exercises.",
    dueDate: "2026-12-20T23:59",
    driveLink: "https://drive.google.com/",
    courseId: "course-admin-1",
    createdBy: "admin-1",
    submissionType: "INDIVIDUAL",
    assignedStudentIds: allStudentIds,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "assignment-2",
    title: "React Mini Project",
    description: "Build a responsive React application.",
    dueDate: "2026-12-25T23:59",
    driveLink: "https://drive.google.com/",
    courseId: "course-admin-1",
    createdBy: "admin-1",
    submissionType: "GROUP",
    assignedStudentIds: allStudentIds,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "assignment-3",
    title: "Database Management",
    description: "Complete SQL and database exercises.",
    dueDate: "2026-12-28T23:59",
    driveLink: "https://drive.google.com/",
    courseId: "course-admin-2",
    createdBy: "admin-2",
    submissionType: "INDIVIDUAL",
    assignedStudentIds: allStudentIds,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const initialSubmissions: Submission[] = [
  {
    id: "sub-1",
    assignmentId: "assignment-1",
    studentId: "student-1",
    status: "SUBMITTED",
    submittedAt: new Date().toISOString(),
  },
  {
    id: "sub-2",
    assignmentId: "assignment-1",
    studentId: "student-2",
    status: "PENDING",
    submittedAt: null,
  },
  {
    id: "sub-3",
    assignmentId: "assignment-1",
    studentId: "student-3",
    status: "SUBMITTED",
    submittedAt: new Date().toISOString(),
  },
  {
    id: "sub-4",
    assignmentId: "assignment-1",
    studentId: "student-4",
    status: "PENDING",
    submittedAt: null,
  },
  {
    id: "sub-5",
    assignmentId: "assignment-1",
    studentId: "student-5",
    status: "PENDING",
    submittedAt: null,
  },
];

export const createInitialSubmissions = (
  assignments: Assignment[]
): Submission[] => {
  return assignments.flatMap((assignment) =>
    assignment.assignedStudentIds.map((studentId) => ({
      id: crypto.randomUUID(),
      assignmentId: assignment.id,
      studentId,
      status: "PENDING" as const,
      submittedAt: null,
    }))
  );
};