
import {
  Card,
  Tag,
  Button,
  Typography,
  Progress,
} from "antd";

import {
  CalendarDays,
  ExternalLink,
  FileText,
} from "lucide-react";

import dayjs from "dayjs";

import type { Assignment } from "../../types/assignment.types";

const { Text, Title, Paragraph } = Typography;

interface Props {
  assignment: Assignment;
  status: "PENDING" | "SUBMITTED";
  onSubmit: () => void;
}

export default function AssignmentCard({
  assignment,
  status,
  onSubmit,
}: Props) {
  const overdue =
    status === "PENDING" &&
    dayjs(assignment.dueDate).isBefore(dayjs(), "day");

  const statusColor =
    status === "SUBMITTED"
      ? "success"
      : overdue
        ? "error"
        : "warning";

  return (
    <Card
      className="h-full !rounded-xl dashboard-card hover:!border-[#C5B0ED] transition-all"
      styles={{ body: { padding: 18 } }}
    >
      <div className="flex justify-between items-start gap-2 mb-3">
        <div className="w-10 h-10 rounded-xl bg-[#F1EDFA] flex items-center justify-center text-[#8965D5]">
          <FileText size={20} />
        </div>

        <Tag color={statusColor}>
          {overdue ? "Overdue" : status}
        </Tag>
      </div>

      <Title level={5} className="!mb-1">
        {assignment.title}
      </Title>

      <Paragraph
        type="secondary"
        ellipsis={{ rows: 2 }}
        className="!text-xs !mb-4"
      >
        {assignment.description}
      </Paragraph>

      <div className="flex items-center gap-2 mb-4 text-[#89869A]">
        <CalendarDays size={15} />

        <Text type="secondary" className="text-xs">
          Due {dayjs(assignment.dueDate).format("DD MMM YYYY")}
        </Text>
      </div>

      <Progress
        percent={status === "SUBMITTED" ? 100 : 0}
        showInfo={false}
        strokeColor="#8965D5"
        size="small"
      />

      <div className="flex flex-wrap gap-2 mt-4">
        <Button
          size="middle"
          icon={<ExternalLink size={14} />}
          href={assignment.driveLink}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1"
        >
          Drive
        </Button>

        <Button
          type="primary"
          size="middle"
          disabled={status === "SUBMITTED"}
          onClick={onSubmit}
          className="flex-1"
        >
          {status === "SUBMITTED" ? "Completed" : "Submit"}
        </Button>
      </div>
    </Card>
  );
}
