
import { useMemo, useState } from "react";

import {
  Card,
  Empty,
  Select,
  Typography,
} from "antd";

import { useApp } from "../../hooks/useApp";

import AssignmentTable from "../../components/assignments/AssignmentTable";
import type { AssignmentTableRow } from "../../components/assignments/AssignmentTable";
import SubmissionDialog from "../../components/assignments/SubmissionDialog";

const { Title } = Typography;

export default function MyAssignments() {
  const { currentUser, assignments, submissions } = useApp();

  const [filter, setFilter] = useState("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo<AssignmentTableRow[]>(() => {
    if (!currentUser) return [];

    return assignments.filter((assignment) => {
      if (!assignment.assignedStudentIds.includes(currentUser.id)) {
        return false;
      }

      const submission = submissions.find(
        (item) =>
          item.assignmentId === assignment.id &&
          item.studentId === currentUser.id
      );

      const status = submission?.status ?? "PENDING";

      return (
        filter === "ALL" ||
        status === filter
      );
    }).map((assignment) => {
      const submission = submissions.find(
        (item) =>
          item.assignmentId === assignment.id &&
          item.studentId === currentUser.id
      );

      return {
        assignment,
        status: submission?.status ?? "PENDING",
      };
    });
  }, [assignments, submissions, currentUser, filter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pt-3">
        <Title level={2}>Assignments</Title>

        <Select
          value={filter}
          onChange={setFilter}
          options={[
            { label: "All", value: "ALL" },
            { label: "Pending", value: "PENDING" },
            { label: "Submitted", value: "SUBMITTED" },
          ]}
          className="w-40"
        />
      </div>

      {filtered.length === 0 ? (
        <Card>
          <Empty description="No assignments found" />
        </Card>
      ) : (
        <AssignmentTable
          assignments={filtered}
          onSubmit={setSelectedId}
        />
      )}

      {selectedId && (
        <SubmissionDialog
          assignmentId={selectedId}
          open
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  );
}
