
import { createContext } from "react";

import type { User } from "../types/user.types";

import type {
  Assignment,
  AssignmentInput,
  Submission,
} from "../types/assignment.types";

interface AppContextType {
  currentUser: User | null;
  users: User[];
  assignments: Assignment[];
  submissions: Submission[];

  login: (userId: string) => void;
  logout: () => void;

  createAssignment: (data: AssignmentInput) => void;

  updateAssignment: (
    id: string,
    data: AssignmentInput
  ) => void;

  deleteAssignment: (id: string) => void;

  submitAssignment: (
    assignmentId: string,
    studentId: string
  ) => void;
}

export const AppContext =
  createContext<AppContextType | undefined>(undefined);
