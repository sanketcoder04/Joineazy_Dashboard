
import { useMemo } from "react";

import {
  Card,
  Col,
  Empty,
  Progress,
  Row,
  Table,
  Typography,
} from "antd";

import type { ColumnsType } from "antd/es/table";

import {
  BookOpen,
  CheckCircle,
  Clock,
  Users,
} from "lucide-react";

import { useApp } from "../../hooks/useApp";
import StatCard from "../../components/common/StatCard";

import { getAssignmentProgress } from "../../utils/assignment.utils";

import type { Assignment } from "../../types/assignment.types";

const { Title } = Typography;

export default function AdminDashboard() {
  const {
    currentUser,
    assignments,
    submissions
  } = useApp();

  const myAssignments = useMemo(
    () =>
      assignments.filter(
        (item) => item.createdBy === currentUser!.id
      ),
    [assignments, currentUser]
  );

  const totalStudents = new Set(
    myAssignments.flatMap(
      (item) => item.assignedStudentIds
    )
  ).size;

  const totalSubmitted = submissions.filter((item) =>
    myAssignments.some(
      (assignment) =>
        assignment.id === item.assignmentId
    ) && item.status === "SUBMITTED"
  ).length;

  const totalPending = submissions.filter((item) =>
    myAssignments.some(
      (assignment) =>
        assignment.id === item.assignmentId
    ) && item.status === "PENDING"
  ).length;

  const columns: ColumnsType<Assignment> = [
    {
      title: "Assignment",
      dataIndex: "title",
      key: "title",
    },
    {
      title: "Assigned",
      key: "assigned",
      render: (_, record) =>
        record.assignedStudentIds.length,
    },
    {
      title: "Progress",
      key: "progress",
      render: (_, record) => {
        const data = getAssignmentProgress(
          record.id,
          submissions
        );

        return (
          <Progress
            percent={data.percentage}
            size="small"
          />
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <Title level={2}>Admin Dashboard</Title>
        <p className="text-gray-500">
          Monitor your assignments and student progress.
        </p>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={6}>
          <StatCard
            title="Assignments"
            value={myAssignments.length}
            icon={<BookOpen />}
            color="#5267A8"
          />
        </Col>

        <Col xs={24} lg={6}>
          <StatCard
            title="Students"
            value={totalStudents}
            icon={<Users />}
            color="#8B5CF6"
          />
        </Col>

        <Col xs={24} lg={6}>
          <StatCard
            title="Submitted"
            value={totalSubmitted}
            icon={<CheckCircle />}
            color="#269B76"
          />
        </Col>

        <Col xs={24} lg={6}>
          <StatCard
            title="Pending"
            value={totalPending}
            icon={<Clock />}
            color="#E6A23C"
          />
        </Col>
      </Row>

      <Card title="Assignment Completion Overview">
        {myAssignments.length === 0 ? (
          <Empty description="No assignments created yet" />
        ) : (
          <div className="space-y-5">
            {myAssignments.map((assignment) => {
              const progress = getAssignmentProgress(
                assignment.id,
                submissions
              );

              return (
                <div key={assignment.id}>
                  <div className="flex justify-between mb-2">
                    <strong>{assignment.title}</strong>
                    <span>{progress.percentage}%</span>
                  </div>

                  <Progress percent={progress.percentage} />

                  <span className="text-xs text-gray-500">
                    {progress.submitted} submitted out of {progress.total}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <Card title="Recently Created Assignments">
        <Table
          rowKey="id"
          columns={columns}
          dataSource={myAssignments}
          pagination={{ pageSize: 5 }}
          scroll={{ x: 500 }}
        />
      </Card>
    </div>
  );
}
