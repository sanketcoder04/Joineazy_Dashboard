export interface StudyGroup {
  id: string;
  courseId: string;
  name: string;
  leaderId: string;
  memberIds: string[];
  createdAt: string;
}

export interface GroupAcknowledgement {
  id: string;
  assignmentId: string;
  groupId: string;
  leaderId: string;
  memberIds: string[];
  acknowledgedAt: string;
}