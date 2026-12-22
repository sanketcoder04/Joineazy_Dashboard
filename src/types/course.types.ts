export interface Course {
  id: string;
  title: string;
  code: string;
  description: string;
  professorId: string;
  studentIds: string[];
}