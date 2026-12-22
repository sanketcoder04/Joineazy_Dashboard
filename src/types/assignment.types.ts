export type AssignmentStatus = "PENDING" | "SUBMITTED";

export type SubmissionType = "INDIVIDUAL" | "GROUP";

export interface Assignment {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  driveLink: string;
  courseId: string;
  createdBy: string;
  submissionType: SubmissionType;
  assignedStudentIds: string[];
  createdAt: string;
  updatedAt: string;
}

export type AssignmentInput = Omit<
  Assignment,
  "id" | "createdBy" | "createdAt" | "updatedAt"
>;

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  status: AssignmentStatus;
  submittedAt: string | null;
}