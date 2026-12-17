import dayjs from "dayjs";
import type { Assignment, Submission } from "../types/assignment.types";

export const getAssignmentProgress = (
  assignmentId: string,
  submissions: Submission[]
) => {
  const records = submissions.filter(
    (item) => item.assignmentId === assignmentId
  );

  const total = records.length;

  const submitted = records.filter(
    (item) => item.status === "SUBMITTED"
  ).length;

  return {
    total,
    submitted,
    pending: total - submitted,
    percentage:
      total === 0
        ? 0
        : Math.round((submitted / total) * 100),
  };
};

export const getStudentProgress = (
  studentId: string,
  assignments: Assignment[],
  submissions: Submission[]
) => {
  const assigned = assignments.filter((assignment) =>
    assignment.assignedStudentIds.includes(studentId)
  );

  const records = submissions.filter((submission) =>
    assigned.some(
      (assignment) => assignment.id === submission.assignmentId
    ) && submission.studentId === studentId
  );

  const total = assigned.length;

  const submitted = records.filter(
    (item) => item.status === "SUBMITTED"
  ).length;

  return {
    total,
    submitted,
    pending: total - submitted,
    percentage:
      total === 0
        ? 0
        : Math.round((submitted / total) * 100),
  };
};

export const isOverdue = (dueDate: string) =>
  dayjs(dueDate).isBefore(dayjs(), "day");
