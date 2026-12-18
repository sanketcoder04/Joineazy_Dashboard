export type AssignmentStatus = "PENDING" | "SUBMITTED";

export type AssignmentTarget = "ALL" | "SELECTED";

export type AssignmentInput = Omit<
  Assignment,
  "id" | "createdBy" | "createdAt" | "updatedAt"
>;

export interface Assignment {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  driveLink: string;
  createdBy: string;
  targetType: AssignmentTarget;
  assignedStudentIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  status: AssignmentStatus;
  submittedAt: string | null;
}
