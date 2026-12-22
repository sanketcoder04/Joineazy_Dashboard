import { Button, Table, Tag, Typography, Space } from "antd";
import type { ColumnsType } from "antd/es/table";
import { ExternalLink, Eye } from "lucide-react";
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
  onSubmit?: (assignmentId: string) => void;
  onView?: (assignmentId: string) => void;
  isPaginated?: boolean;
}

export default function AssignmentTable({
  assignments,
  onSubmit,
  onView,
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
      title: "Deadline",
      key: "dueDate",
      width: 180,
      render: (_, record) => {
        const overdue =
          record.status === "PENDING" &&
          dayjs(record.assignment.dueDate).isBefore(dayjs());

        return (
          <div>
            <Text type={overdue ? "danger" : "secondary"}>
              {dayjs(record.assignment.dueDate).format("DD MMM YYYY")}
            </Text>
            <Text type="secondary" className="block text-xs">
              {dayjs(record.assignment.dueDate).format("hh:mm A")}
            </Text>
          </div>
        );
      },
    },
    {
      title: "Type",
      key: "type",
      width: 120,
      render: (_, record) => (
        <Tag
          color={
            record.assignment.submissionType === "GROUP" ? "purple" : "blue"
          }
        >
          {record.assignment.submissionType}
        </Tag>
      ),
    },
    {
      title: "Status",
      key: "status",
      width: 110,
      render: (_, record) => {
        const overdue =
          record.status === "PENDING" &&
          dayjs(record.assignment.dueDate).isBefore(dayjs());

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
            {record.status === "SUBMITTED"
              ? "Acknowledged"
              : overdue
                ? "Overdue"
                : "Pending"}
          </Tag>
        );
      },
    },
    {
      title: "Resources",
      key: "resources",
      width: 100,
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
      width: 130,
      render: (_, record) => (
        <Space>
          {onView ? (
            <Button
              type="primary"
              ghost
              icon={<Eye size={15} />}
              onClick={() => onView(record.assignment.id)}
            >
              Details
            </Button>
          ) : (
            <Button
              type="primary"
              disabled={record.status === "SUBMITTED"}
              onClick={() => onSubmit?.(record.assignment.id)}
            >
              {record.status === "SUBMITTED" ? "Completed" : "Submit"}
            </Button>
          )}
        </Space>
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
      scroll={{ x: 950 }}
    />
  );
}
