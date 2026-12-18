import {
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { User } from "../types/user.types";
import type {
  Assignment,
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

      return users.find((user) => user.id === id) ?? null;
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

  const createAssignment = (data: Assignment) => {
    setAssignments((previous) => [
      data,
      ...previous,
    ]);

    setSubmissions((previous) => [
      ...previous,
      ...data.assignedStudentIds.map((studentId) => ({
        id: crypto.randomUUID(),
        assignmentId: data.id,
        studentId,
        status: "PENDING" as const,
        submittedAt: null,
      })),
    ]);
  };

  const updateAssignment = (data: Assignment) => {
    setAssignments((previous) =>
      previous.map((item) =>
        item.id === data.id ? data : item
      )
    );

    setSubmissions((previous) => {
      const existing = previous.filter(
        (item) => item.assignmentId === data.id
      );

      const retained = existing.filter((item) =>
        data.assignedStudentIds.includes(item.studentId)
      );

      const newRecords = data.assignedStudentIds
        .filter(
          (studentId) =>
            !existing.some(
              (item) => item.studentId === studentId
            )
        )
        .map((studentId) => ({
          id: crypto.randomUUID(),
          assignmentId: data.id,
          studentId,
          status: "PENDING" as const,
          submittedAt: null,
        }));

      return [
        ...previous.filter(
          (item) => item.assignmentId !== data.id
        ),
        ...retained,
        ...newRecords,
      ];
    });
  };

  const deleteAssignment = (id: string) => {
    setAssignments((previous) =>
      previous.filter((item) => item.id !== id)
    );

    setSubmissions((previous) =>
      previous.filter((item) => item.assignmentId !== id)
    );
  };

  const submitAssignment = (
    assignmentId: string,
    studentId: string
  ) => {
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
