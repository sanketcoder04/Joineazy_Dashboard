
import { useMemo, useState } from "react";

import {
  Card,
  Col,
  Empty,
  Row,
  Select,
  Typography,
} from "antd";

import { useApp } from "../../hooks/useApp";

import AssignmentCard from "../../components/assignments/AssignmentCard";
import SubmissionDialog from "../../components/assignments/SubmissionDialog";

const { Title } = Typography;

export default function MyAssignments() {
  const { currentUser, assignments, submissions } = useApp();

  const [filter, setFilter] = useState("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return assignments.filter((assignment) => {
      if (
        !assignment.assignedStudentIds.includes(currentUser!.id)
      ) return false;

      const submission = submissions.find(
        (item) =>
          item.assignmentId === assignment.id &&
          item.studentId === currentUser!.id
      );

      return (
        filter === "ALL" ||
        submission?.status === filter
      );
    });
  }, [assignments, submissions, currentUser, filter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Title level={2}>My Assignments</Title>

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
        <Row gutter={[16, 16]}>
          {filtered.map((assignment) => {
            const record = submissions.find(
              (item) =>
                item.assignmentId === assignment.id &&
                item.studentId === currentUser!.id
            );

            return (
              <Col xs={24} md={12} xl={8} key={assignment.id}>
                <AssignmentCard
                  assignment={assignment}
                  status={record?.status ?? "PENDING"}
                  onSubmit={() => setSelectedId(assignment.id)}
                />
              </Col>
            );
          })}
        </Row>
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
