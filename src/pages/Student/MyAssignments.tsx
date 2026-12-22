import { useMemo, useState } from "react";
import { Card, Empty, Select, Typography, Tag } from "antd";
import { useSearchParams } from "react-router-dom";

import { useApp } from "../../hooks/useApp";
import AssignmentTable from "../../components/assignments/AssignmentTable";
import type { AssignmentTableRow } from "../../components/assignments/AssignmentTable";
import AssignmentAcknowledgementDialog from "../../components/assignments/AssignmentAcknowledgementDialog";

const { Title, Text } = Typography;

export default function MyAssignments() {
  const { currentUser, courses, assignments, submissions } = useApp();

  const [searchParams, setSearchParams] = useSearchParams();

  const courseId = searchParams.get("courseId") ?? "ALL";

  const [filter, setFilter] = useState("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const enrolledCourses = useMemo(
    () =>
      courses.filter((course) =>
        course.studentIds.includes(currentUser?.id ?? ""),
      ),
    [courses, currentUser],
  );

  const filtered = useMemo<AssignmentTableRow[]>(() => {
    if (!currentUser) return [];

    return assignments
      .filter((assignment) => {
        if (!assignment.assignedStudentIds.includes(currentUser.id)) {
          return false;
        }

        if (courseId !== "ALL" && assignment.courseId !== courseId) {
          return false;
        }

        const submission = submissions.find(
          (item) =>
            item.assignmentId === assignment.id &&
            item.studentId === currentUser.id,
        );

        const status = submission?.status ?? "PENDING";

        return filter === "ALL" || status === filter;
      })
      .map((assignment) => {
        const submission = submissions.find(
          (item) =>
            item.assignmentId === assignment.id &&
            item.studentId === currentUser.id,
        );

        return {
          assignment,
          status: submission?.status ?? "PENDING",
        };
      });
  }, [assignments, submissions, currentUser, filter, courseId]);

  const selectedCourse = enrolledCourses.find(
    (course) => course.id === courseId,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3">
        <div>
          <Title level={2} className="!mb-1">
            {selectedCourse?.title ?? "My Assignments"}
          </Title>

          <Text type="secondary">
            View assignment details, deadlines and acknowledgement status.
          </Text>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <Select
            value={courseId}
            onChange={(value) => {
              setSearchParams(value === "ALL" ? {} : { courseId: value });
            }}
            className="w-full sm:!w-52"
            options={[
              { label: "All Courses", value: "ALL" },
              ...enrolledCourses.map((course) => ({
                label: course.title,
                value: course.id,
              })),
            ]}
          />

          <Select
            value={filter}
            onChange={setFilter}
            className="w-full sm:!w-40"
            options={[
              { label: "All Status", value: "ALL" },
              { label: "Pending", value: "PENDING" },
              { label: "Acknowledged", value: "SUBMITTED" },
            ]}
          />
        </div>
      </div>

      {selectedCourse && (
        <Card className="dashboard-card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <Text strong>{selectedCourse.title}</Text>
              <Text type="secondary" className="block text-xs mt-1">
                {selectedCourse.code} · {selectedCourse.description}
              </Text>
            </div>
            <Tag color="purple">{filtered.length} Assignments</Tag>
          </div>
        </Card>
      )}

      {filtered.length === 0 ? (
        <Card className="dashboard-card">
          <Empty description="No assignments found for this selection." />
        </Card>
      ) : (
        <AssignmentTable assignments={filtered} onView={setSelectedId} />
      )}

      <AssignmentAcknowledgementDialog
        assignmentId={selectedId}
        open={Boolean(selectedId)}
        onClose={() => setSelectedId(null)}
      />
    </div>
  );
}
