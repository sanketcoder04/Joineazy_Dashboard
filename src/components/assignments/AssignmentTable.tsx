import { Button, Table, Tag, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";
import { ExternalLink } from "lucide-react";
import dayjs from "dayjs";

import type {
  Assignment,
  AssignmentStatus,
} from "../../types/assignment.types";

const { Link, Text } = Typography;

export interface AssignmentTableRow {
  assignment: Assignment;
  status: AssignmentStatus;
}

interface Props {
  assignments: AssignmentTableRow[];
  onSubmit: (assignmentId: string) => void;
  isPaginated?: boolean;
}

export default function AssignmentTable({
  assignments,
  onSubmit,
  isPaginated = true,
}: Props) {
  const columns: ColumnsType<AssignmentTableRow> = [
    {
      title: "Assignment",
      key: "assignment",
      width: 280,
      render: (_, record) => (
        <div className="min-w-[220px]">
          <Text strong className="block">
            {record.assignment.title}
          </Text>
          <Text type="secondary" className="text-xs">
            {record.assignment.description}
          </Text>
        </div>
      ),
    },
    {
      title: "Due Date",
      key: "dueDate",
      width: 140,
      render: (_, record) => (
        <Text type="secondary">
          {dayjs(record.assignment.dueDate).format("DD MMM YYYY")}
        </Text>
      ),
    },
    {
      title: "Status",
      key: "status",
      width: 50,
      render: (_, record) => {
        const overdue =
          record.status === "PENDING" &&
          dayjs(record.assignment.dueDate).isBefore(dayjs(), "day");

        return (
          <Tag
            color={
              record.status === "SUBMITTED"
                ? "success"
                : overdue
                  ? "error"
                  : "warning"
            }
          >
            {overdue ? "Overdue" : record.status}
          </Tag>
        );
      },
    },
    {
      title: "Resources",
      key: "resources",
      width: 40,
      render: (_, record) => (
        <Link
          href={record.assignment.driveLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1"
        >
          <ExternalLink size={14} />
          Drive
        </Link>
      ),
    },
    {
      title: "Action",
      key: "action",
      width: 20,
      render: (_, record) => (
        <Button
          type="primary"
          disabled={record.status === "SUBMITTED"}
          onClick={() => onSubmit(record.assignment.id)}
        >
          {record.status === "SUBMITTED" ? "Completed" : "Submit"}
        </Button>
      ),
    },
  ];

  return (
    <Table
      className="assignment-table dashboard-card !rounded-xl !overflow-x-hidden !overflow-y-hidden"
      columns={columns}
      dataSource={assignments}
      rowKey={(record) => record.assignment.id}
      pagination={isPaginated ? { pageSize: 10 } : false}
      scroll={{ x: 800 }}
    />
  );
}
