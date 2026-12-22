import type { Dispatch, SetStateAction } from "react";
import type { User } from "../types/user.types";
import type {
  Assignment,
  AssignmentInput,
  Submission,
} from "../types/assignment.types";
import type { ActionResult } from "../context/AppContext";
import { createId } from "../services/storage.service";

interface UseAssignmentActionsProps {
  currentUser: User | null;
  assignments: Assignment[];
  setAssignments: Dispatch<SetStateAction<Assignment[]>>;
  setSubmissions: Dispatch<SetStateAction<Submission[]>>;
}

export const useAssignmentActions = ({
  currentUser,
  assignments,
  setAssignments,
  setSubmissions,
}: UseAssignmentActionsProps) => {
  const createAssignment = (data: AssignmentInput): Assignment | null => {
    if (!currentUser || currentUser.role !== "ADMIN") {
      return null;
    }

    const now = new Date().toISOString();

    const newAssignment: Assignment = {
      ...data,
      id: createId(),
      createdBy: currentUser.id,
      createdAt: now,
      updatedAt: now,
    };

    setAssignments((previous) => [...previous, newAssignment]);

    const newSubmissions: Submission[] = data.assignedStudentIds.map(
      (studentId) => ({
        id: createId(),
        assignmentId: newAssignment.id,
        studentId,
        status: "PENDING",
        submittedAt: null,
      }),
    );

    setSubmissions((previous) => [...previous, ...newSubmissions]);

    return newAssignment;
  };

  const updateAssignment = (
    assignmentId: string,
    data: AssignmentInput,
  ): ActionResult => {
    if (!currentUser || currentUser.role !== "ADMIN") {
      return {
        success: false,
        message: "You are not authorized to edit assignments.",
      };
    }

    const existing = assignments.find(
      (item) => item.id === assignmentId && item.createdBy === currentUser.id,
    );

    if (!existing) {
      return {
        success: false,
        message: "Assignment not found.",
      };
    }

    const updatedAssignment: Assignment = {
      ...existing,
      ...data,
      updatedAt: new Date().toISOString(),
    };

    setAssignments((previous) =>
      previous.map((item) =>
        item.id === assignmentId ? updatedAssignment : item,
      ),
    );

    setSubmissions((previous) => {
      const retained = previous.filter(
        (item) =>
          item.assignmentId !== assignmentId ||
          data.assignedStudentIds.includes(item.studentId),
      );

      const existingStudentIds = retained
        .filter((item) => item.assignmentId === assignmentId)
        .map((item) => item.studentId);

      const newRows: Submission[] = data.assignedStudentIds
        .filter((id) => !existingStudentIds.includes(id))
        .map((studentId) => ({
          id: createId(),
          assignmentId,
          studentId,
          status: "PENDING",
          submittedAt: null,
        }));

      return [...retained, ...newRows];
    });

    return { success: true };
  };

  const deleteAssignment = (assignmentId: string): void => {
    if (!currentUser || currentUser.role !== "ADMIN") return;

    const existing = assignments.find(
      (item) => item.id === assignmentId && item.createdBy === currentUser.id,
    );

    if (!existing) return;

    setAssignments((previous) =>
      previous.filter((item) => item.id !== assignmentId),
    );

    setSubmissions((previous) =>
      previous.filter((item) => item.assignmentId !== assignmentId),
    );
  };

  const submitAssignment = (assignmentId: string): ActionResult => {
    if (!currentUser || currentUser.role !== "STUDENT") {
      return {
        success: false,
        message: "Only students can acknowledge submissions.",
      };
    }

    const assignment = assignments.find((item) => item.id === assignmentId);

    if (!assignment) {
      return {
        success: false,
        message: "Assignment not found.",
      };
    }

    if (assignment.submissionType !== "INDIVIDUAL") {
      return {
        success: false,
        message: "This assignment requires group acknowledgement.",
      };
    }

    if (!assignment.assignedStudentIds.includes(currentUser.id)) {
      return {
        success: false,
        message: "You are not assigned to this assignment.",
      };
    }

    const existing = assignments.find((item) => item.id === assignmentId);

    if (!existing) {
      return {
        success: false,
        message: "Assignment not found.",
      };
    }

    const submittedAt = new Date().toISOString();

    setSubmissions((previous) => {
      const alreadySubmitted = previous.some(
        (item) =>
          item.assignmentId === assignmentId &&
          item.studentId === currentUser.id &&
          item.status === "SUBMITTED",
      );

      if (alreadySubmitted) return previous;

      const exists = previous.some(
        (item) =>
          item.assignmentId === assignmentId &&
          item.studentId === currentUser.id,
      );

      if (!exists) {
        return [
          ...previous,
          {
            id: createId(),
            assignmentId,
            studentId: currentUser.id,
            status: "SUBMITTED",
            submittedAt,
          },
        ];
      }

      return previous.map((item) =>
        item.assignmentId === assignmentId && item.studentId === currentUser.id
          ? {
              ...item,
              status: "SUBMITTED",
              submittedAt,
            }
          : item,
      );
    });

    return { success: true };
  };

  return {
    createAssignment,
    updateAssignment,
    deleteAssignment,
    submitAssignment,
  };
};
