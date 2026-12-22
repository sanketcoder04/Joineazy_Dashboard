import { useEffect, useState, type ReactNode } from "react";
import type { User } from "../types/user.types";
import type { Assignment, Submission } from "../types/assignment.types";
import type { Course } from "../types/course.types";
import type { StudyGroup, GroupAcknowledgement } from "../types/group.types";
import { AppContext, type AppContextType } from "./AppContext";
import { initializeStorage, storageService } from "../services/storage.service";
import { useAuthActions } from "../hooks/useAuthActions";
import { useAssignmentActions } from "../hooks/useAssignmentActions";
import { useGroupActions } from "../hooks/useGroupActions";

interface Props {
  children: ReactNode;
}

export const AppProvider = ({ children }: Props) => {
  const [initialData] = useState(() => initializeStorage());
  const [users, setUsers] = useState<User[]>(initialData.users);
  const [courses, setCourses] = useState<Course[]>(initialData.courses);
  const [assignments, setAssignments] = useState<Assignment[]>(
    initialData.assignments,
  );
  const [submissions, setSubmissions] = useState<Submission[]>(
    initialData.submissions,
  );
  const [groups, setGroups] = useState<StudyGroup[]>(initialData.groups);
  const [acknowledgements, setAcknowledgements] = useState<
    GroupAcknowledgement[]
  >(initialData.acknowledgements);
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const savedUser = storageService.getCurrentUser();

    if (!savedUser) return null;

    return initialData.users.find((user) => user.id === savedUser.id) ?? null;
  });

  useEffect(() => {
    storageService.setUsers(users);
  }, [users]);

  useEffect(() => {
    storageService.setCourses(courses);
  }, [courses]);

  useEffect(() => {
    storageService.setAssignments(assignments);
  }, [assignments]);

  useEffect(() => {
    storageService.setSubmissions(submissions);
  }, [submissions]);

  useEffect(() => {
    storageService.setGroups(groups);
  }, [groups]);

  useEffect(() => {
    storageService.setAcknowledgements(acknowledgements);
  }, [acknowledgements]);

  const authActions = useAuthActions({
    users,
    setUsers,
    setCourses,
    setCurrentUser,
  });

  const assignmentActions = useAssignmentActions({
    currentUser,
    assignments,
    setAssignments,
    setSubmissions,
  });

  const groupActions = useGroupActions({
    currentUser,
    courses,
    assignments,
    groups,
    setGroups,
    acknowledgements,
    setAcknowledgements,
    setSubmissions,
  });

  const contextValue: AppContextType = {
    currentUser,
    users,
    courses,
    assignments,
    submissions,
    groups,
    acknowledgements,

    ...authActions,
    ...assignmentActions,
    ...groupActions,
  };

  return (
    <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>
  );
};
