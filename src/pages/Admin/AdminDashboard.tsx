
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
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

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

  const assignmentCompletionData = myAssignments.map((assignment) => {
    const progress = getAssignmentProgress(
      assignment.id,
      submissions
    );

    return {
      name: assignment.title,
      submitted: progress.submitted,
      pending: progress.pending,
    };
  });

  const columns: ColumnsType<Assignment> = [
    {
      title: "Recent Assignments",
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
      title: "Completion",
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
        <Title level={2} className="pt-3">Welcome, {currentUser?.name}</Title>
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
          <ResponsiveContainer
            width="100%"
            height={Math.max(300, assignmentCompletionData.length * 52)}
          >
            <BarChart
              data={assignmentCompletionData}
              layout="horizontal"
              margin={{ top: 8, right: 24, left: 12, bottom: 8 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                horizontal={false}
              />
              <YAxis type="number" allowDecimals={false} />
              <XAxis
                type="category"
                dataKey="name"
                width={160}
                tick={{ fontSize: 12 }}
              />
              <Tooltip />
              <Legend />
              <Bar
                dataKey="submitted"
                name="Submitted"
                stackId="completion"
                fill="#8B5CF6"
              />
              <Bar
                dataKey="pending"
                name="Pending"
                stackId="completion"
                fill="#c2a9ee"
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </Card>

        <Table
          rowKey="id"
          columns={columns}
          dataSource={myAssignments}
          pagination={{ pageSize: 5 }}
          scroll={{ x: 400 }}
          className="dashboard-card !rounded-xl !overflow-x-hidden !overflow-y-hidden"
        />
    </div>
  );
}
