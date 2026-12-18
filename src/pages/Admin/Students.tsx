import { Avatar, Table, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";

import { useApp } from "../../hooks/useApp";
import type { User } from "../../types/user.types";
import { Copy } from "lucide-react";

const { Text, Title } = Typography;

export default function Students() {
  const { users, assignments, submissions } = useApp();

  const students = users.filter((user) => user.role === "STUDENT");

  const columns: ColumnsType<User> = [
    {
      title: "Student",
      key: "student",
      width: 220,
      render: (_, student) => (
        <div className="flex items-center gap-3">
          <Avatar
            src={student.avatar}
            style={{
              background: "#8965D5",
            }}
          >
            {student.name.charAt(0).toUpperCase()}
          </Avatar>
          <Text strong>{student.name}</Text>
        </div>
      ),
    },
    {
      title: "Student ID",
      dataIndex: "id",
      key: "id",
      width: 220,
      render: (id: string) => (
        <span className="flex items-center gap-3">
          <Text
            copyable={{ text: id, icon: <Copy size={16} color="#8965D5" /> }}
          >
            {id}
          </Text>
        </span>
      ),
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
      width: 260,
      render: (email: string) => (
        <span className="flex items-center gap-3">
          <Text
            copyable={{ text: email, icon: <Copy size={16} color="#8965D5" /> }}
          >
            {email}
          </Text>
        </span>
      ),
    },
    {
      title: "Assignments",
      key: "assignments",
      width: 130,
      render: (_, student) => (
        <Text>
          {
            assignments.filter((assignment) =>
              assignment.assignedStudentIds.includes(student.id),
            ).length
          }
        </Text>
      ),
    },
    {
      title: "Submitted",
      key: "submitted",
      width: 130,
      render: (_, student) => (
        <Text>
          {
            submissions.filter(
              (submission) =>
                submission.studentId === student.id &&
                submission.status === "SUBMITTED",
            ).length
          }
        </Text>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="pt-3">
        <Title level={2}>Student Details</Title>
        <Text type="secondary">All registered students</Text>
      </div>

      <Table
        columns={columns}
        dataSource={students}
        pagination={{ pageSize: 10, responsive: true }}
        className="dashboard-card !rounded-xl !overflow-x-hidden !overflow-y-hidden"
        rowKey="id"
        scroll={{ x: 960 }}
      />
    </div>
  );
}
