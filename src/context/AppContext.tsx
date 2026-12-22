import { createContext } from "react";
import type { User, UserRole } from "../types/user.types";
import type {
  Assignment,
  AssignmentInput,
  Submission,
} from "../types/assignment.types";
import type { Course } from "../types/course.types";
import type { StudyGroup, GroupAcknowledgement } from "../types/group.types";

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface ActionResult {
  success: boolean;
  message?: string;
}

export interface AppContextType {
  currentUser: User | null;

  users: User[];
  courses: Course[];
  assignments: Assignment[];
  submissions: Submission[];
  groups: StudyGroup[];
  acknowledgements: GroupAcknowledgement[];

  login: (email: string, password: string) => ActionResult;
  register: (data: RegisterInput) => ActionResult;
  logout: () => void;

  createAssignment: (data: AssignmentInput) => Assignment | null;
  updateAssignment: (
    assignmentId: string,
    data: AssignmentInput,
  ) => ActionResult;
  deleteAssignment: (assignmentId: string) => void;

  submitAssignment: (assignmentId: string) => ActionResult;

  createGroup: (courseId: string, name: string) => ActionResult;
  joinGroup: (groupId: string) => ActionResult;

  acknowledgeGroupAssignment: (
    assignmentId: string,
    groupId: string,
  ) => ActionResult;
}

export const AppContext = createContext<AppContextType | undefined>(undefined);
