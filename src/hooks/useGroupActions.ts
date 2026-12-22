import type { Dispatch, SetStateAction } from "react";
import type { User } from "../types/user.types";
import type { Course } from "../types/course.types";
import type { Assignment, Submission } from "../types/assignment.types";
import type { StudyGroup, GroupAcknowledgement } from "../types/group.types";
import type { ActionResult } from "../context/AppContext";
import { createId } from "../services/storage.service";

interface UseGroupActionsProps {
  currentUser: User | null;
  courses: Course[];
  assignments: Assignment[];
  groups: StudyGroup[];
  setGroups: Dispatch<SetStateAction<StudyGroup[]>>;
  acknowledgements: GroupAcknowledgement[];
  setAcknowledgements: Dispatch<SetStateAction<GroupAcknowledgement[]>>;
  setSubmissions: Dispatch<SetStateAction<Submission[]>>;
}

export const useGroupActions = ({
  currentUser,
  courses,
  assignments,
  groups,
  setGroups,
  acknowledgements,
  setAcknowledgements,
  setSubmissions,
}: UseGroupActionsProps) => {
  const createGroup = (courseId: string, name: string): ActionResult => {
    if (!currentUser || currentUser.role !== "STUDENT") {
      return {
        success: false,
        message: "Only students can create groups.",
      };
    }

    if (!name.trim()) {
      return {
        success: false,
        message: "Please enter a group name.",
      };
    }

    const course = courses.find((item) => item.id === courseId);

    if (!course || !course.studentIds.includes(currentUser.id)) {
      return {
        success: false,
        message: "You are not enrolled in this course.",
      };
    }

    const alreadyInGroup = groups.some(
      (group) =>
        group.courseId === courseId && group.memberIds.includes(currentUser.id),
    );

    if (alreadyInGroup) {
      return {
        success: false,
        message: "You already belong to a group in this course.",
      };
    }

    const newGroup: StudyGroup = {
      id: createId(),
      courseId,
      name: name.trim(),
      leaderId: currentUser.id,
      memberIds: [currentUser.id],
      createdAt: new Date().toISOString(),
    };

    setGroups((previous) => [...previous, newGroup]);

    return { success: true };
  };

  const joinGroup = (groupId: string): ActionResult => {
    if (!currentUser || currentUser.role !== "STUDENT") {
      return {
        success: false,
        message: "Only students can join groups.",
      };
    }

    const group = groups.find((item) => item.id === groupId);

    if (!group) {
      return {
        success: false,
        message: "Group not found.",
      };
    }

    const course = courses.find((item) => item.id === group.courseId);

    if (!course || !course.studentIds.includes(currentUser.id)) {
      return {
        success: false,
        message: "You are not enrolled in this course.",
      };
    }

    const alreadyInGroup = groups.some(
      (item) =>
        item.courseId === group.courseId &&
        item.memberIds.includes(currentUser.id),
    );

    if (alreadyInGroup) {
      return {
        success: false,
        message: "You already belong to a group in this course.",
      };
    }

    setGroups((previous) =>
      previous.map((item) =>
        item.id === groupId
          ? {
              ...item,
              memberIds: [...item.memberIds, currentUser.id],
            }
          : item,
      ),
    );

    return { success: true };
  };

  const acknowledgeGroupAssignment = (
    assignmentId: string,
    groupId: string,
  ): ActionResult => {
    if (!currentUser || currentUser.role !== "STUDENT") {
      return {
        success: false,
        message: "Only students can acknowledge assignments.",
      };
    }

    const assignment = assignments.find((item) => item.id === assignmentId);

    const group = groups.find((item) => item.id === groupId);

    if (!assignment || !group) {
      return {
        success: false,
        message: "Assignment or group not found.",
      };
    }

    if (assignment.submissionType !== "GROUP") {
      return {
        success: false,
        message: "This is not a group assignment.",
      };
    }

    if (assignment.courseId !== group.courseId) {
      return {
        success: false,
        message: "This group does not belong to the assignment course.",
      };
    }

    if (group.leaderId !== currentUser.id) {
      return {
        success: false,
        message: "Only the group leader can acknowledge this assignment.",
      };
    }

    if (
      !group.memberIds.every((id) => assignment.assignedStudentIds.includes(id))
    ) {
      return {
        success: false,
        message: "Some group members are not assigned to this assignment.",
      };
    }

    const alreadyAcknowledged = acknowledgements.some(
      (item) => item.assignmentId === assignmentId && item.groupId === groupId,
    );

    if (alreadyAcknowledged) {
      return {
        success: false,
        message: "This group has already acknowledged the assignment.",
      };
    }

    const acknowledgedAt = new Date().toISOString();

    const newAcknowledgement: GroupAcknowledgement = {
      id: createId(),
      assignmentId,
      groupId,
      leaderId: currentUser.id,
      memberIds: [...group.memberIds],
      acknowledgedAt,
    };

    setAcknowledgements((previous) => [...previous, newAcknowledgement]);

    setSubmissions((previous) => {
      const updated = [...previous];

      group.memberIds.forEach((studentId) => {
        const index = updated.findIndex(
          (item) =>
            item.assignmentId === assignmentId && item.studentId === studentId,
        );

        if (index >= 0) {
          updated[index] = {
            ...updated[index],
            status: "SUBMITTED",
            submittedAt: acknowledgedAt,
          };
        } else {
          updated.push({
            id: createId(),
            assignmentId,
            studentId,
            status: "SUBMITTED",
            submittedAt: acknowledgedAt,
          });
        }
      });

      return updated;
    });

    return { success: true };
  };

  return {
    createGroup,
    joinGroup,
    acknowledgeGroupAssignment,
  };
};
