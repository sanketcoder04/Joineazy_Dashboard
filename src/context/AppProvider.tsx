
import {
  useEffect,
  useState,
  type ReactNode,
} from "react";

import type { User } from "../types/user.types";

import type {
  Assignment,
  AssignmentInput,
  Submission,
} from "../types/assignment.types";

import {
  initializeStorage,
  storageService,
} from "../services/storage.service";

import { AppContext } from "./AppContext";

interface Props {
  children: ReactNode;
}

export const AppProvider = ({ children }: Props) => {
  const [users] = useState<User[]>(() => {
    initializeStorage();
    return storageService.getUsers();
  });

  const [assignments, setAssignments] =
    useState<Assignment[]>(() =>
      storageService.getAssignments()
    );

  const [submissions, setSubmissions] =
    useState<Submission[]>(() =>
      storageService.getSubmissions()
    );

  const [currentUser, setCurrentUser] =
    useState<User | null>(() => {
      const id = storageService.getCurrentUser();

      const storedUsers = storageService.getUsers();

      return storedUsers.find((user) => user.id === id) ?? null;
    });

  useEffect(() => {
    storageService.saveAssignments(assignments);
  }, [assignments]);

  useEffect(() => {
    storageService.saveSubmissions(submissions);
  }, [submissions]);

  const login = (userId: string) => {
    const user = users.find((item) => item.id === userId);

    if (!user) return;

    setCurrentUser(user);
    storageService.saveCurrentUser(userId);
  };

  const logout = () => {
    setCurrentUser(null);
    storageService.saveCurrentUser(null);
  };

  // CREATE ASSIGNMENT
  const createAssignment = (data: AssignmentInput) => {
    if (!currentUser || currentUser.role !== "ADMIN") return;

    const now = new Date().toISOString();

    const newAssignment: Assignment = {
      ...data,
      id: crypto.randomUUID(),
      createdBy: currentUser.id,
      createdAt: now,
      updatedAt: now,
    };

    setAssignments((previous) => [
      newAssignment,
      ...previous,
    ]);

    const newSubmissions: Submission[] =
      data.assignedStudentIds.map((studentId) => ({
        id: crypto.randomUUID(),
        assignmentId: newAssignment.id,
        studentId,
        status: "PENDING",
        submittedAt: null,
      }));

    setSubmissions((previous) => [
      ...previous,
      ...newSubmissions,
    ]);
  };

  // UPDATE ASSIGNMENT
  const updateAssignment = (
    id: string,
    data: AssignmentInput
  ) => {
    if (!currentUser || currentUser.role !== "ADMIN") return;

    const existingAssignment = assignments.find(
      (item) => item.id === id
    );

    if (!existingAssignment ||
        existingAssignment.createdBy !== currentUser.id) {
      return;
    }

    const updatedAssignment: Assignment = {
      ...existingAssignment,
      ...data,
      id,
      updatedAt: new Date().toISOString(),
    };

    setAssignments((previous) =>
      previous.map((item) =>
        item.id === id ? updatedAssignment : item
      )
    );

    setSubmissions((previous) => {
      const existing = previous.filter(
        (item) => item.assignmentId === id
      );

      const retained = existing.filter((item) =>
        data.assignedStudentIds.includes(item.studentId)
      );

      const newRecords: Submission[] =
        data.assignedStudentIds
          .filter(
            (studentId) =>
              !existing.some(
                (item) => item.studentId === studentId
              )
          )
          .map((studentId) => ({
            id: crypto.randomUUID(),
            assignmentId: id,
            studentId,
            status: "PENDING",
            submittedAt: null,
          }));

      return [
        ...previous.filter(
          (item) => item.assignmentId !== id
        ),
        ...retained,
        ...newRecords,
      ];
    });
  };

  // DELETE ASSIGNMENT
  const deleteAssignment = (id: string) => {
    if (!currentUser || currentUser.role !== "ADMIN") return;

    const assignment = assignments.find(
      (item) => item.id === id
    );

    if (!assignment || assignment.createdBy !== currentUser.id) {
      return;
    }

    setAssignments((previous) =>
      previous.filter((item) => item.id !== id)
    );

    setSubmissions((previous) =>
      previous.filter((item) => item.assignmentId !== id)
    );
  };

  // SUBMIT ASSIGNMENT
  const submitAssignment = (
    assignmentId: string,
    studentId: string
  ) => {
    if (
      !currentUser ||
      currentUser.role !== "STUDENT" ||
      currentUser.id !== studentId
    ) {
      return;
    }

    setSubmissions((previous) =>
      previous.map((item) =>
        item.assignmentId === assignmentId &&
        item.studentId === studentId &&
        item.status === "PENDING"
          ? {
              ...item,
              status: "SUBMITTED",
              submittedAt: new Date().toISOString(),
            }
          : item
      )
    );
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        assignments,
        submissions,
        login,
        logout,
        createAssignment,
        updateAssignment,
        deleteAssignment,
        submitAssignment,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
