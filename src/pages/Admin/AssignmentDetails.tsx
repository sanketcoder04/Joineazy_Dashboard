import { useMemo, useState } from "react";
import {
  Card,
  Row,
  Col,
  Typography,
  Tag,
  Table,
  Input,
  Select,
  Button,
  Progress,
  Empty,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  ArrowLeft,
  CalendarDays,
  ExternalLink,
  Search,
  Users,
  CheckCircle2,
  Clock3,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import dayjs from "dayjs";
import { useApp } from "../../hooks/useApp";
import StatCard from "../../components/common/StatCard";
import type { User } from "../../types/user.types";

interface StudentSubmissionRow {
  student: User;
  status: "PENDING" | "SUBMITTED";
  submittedAt: string | null;
}

interface GroupSubmissionRow {
  id: string;
  name: string;
  leaderName: string;
  memberNames: string[];
  memberCount: number;
  status: "PENDING" | "SUBMITTED";
  acknowledgedAt: string | null;
}

const { Title, Text } = Typography;

export default function AssignmentDetails() {
  const params = useParams();
  const id = params.assignmentId ?? params.id;
  const navigate = useNavigate();

  const {
    currentUser,
    assignments,
    submissions,
    users,
    groups,
    acknowledgements,
  } = useApp();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  const assignment = assignments.find((item) => item.id === id);

  const isOwner =
    Boolean(currentUser) && assignment?.createdBy === currentUser?.id;

  const studentRows = useMemo<StudentSubmissionRow[]>(() => {
    if (!assignment) return [];

    return assignment.assignedStudentIds
      .map((studentId) => {
        const student = users.find(
          (user) => user.id === studentId && user.role === "STUDENT",
        );

        if (!student) return null;

        const submission = submissions.find(
          (item) =>
            item.assignmentId === assignment.id && item.studentId === studentId,
        );

        return {
          student,
          status: submission?.status ?? "PENDING",
          submittedAt: submission?.submittedAt ?? null,
        } satisfies StudentSubmissionRow;
      })
      .filter((row): row is StudentSubmissionRow => row !== null);
  }, [assignment, users, submissions]);

  const groupRows = useMemo<GroupSubmissionRow[]>(() => {
    if (!assignment || assignment.submissionType !== "GROUP") {
      return [];
    }

    const courseGroups = groups.filter(
      (group) => group.courseId === assignment.courseId,
    );

    return courseGroups
      .filter((group) =>
        group.memberIds.some((memberId) =>
          assignment.assignedStudentIds.includes(memberId),
        ),
      )
      .map((group) => {
        const acknowledgement = acknowledgements.find(
          (item) =>
            item.assignmentId === assignment.id && item.groupId === group.id,
        );

        const leader = users.find((user) => user.id === group.leaderId);

        const memberNames = group.memberIds
          .filter((memberId) =>
            assignment.assignedStudentIds.includes(memberId),
          )
          .map(
            (memberId) =>
              users.find((user) => user.id === memberId)?.name ??
              "Unknown Student",
          );

        return {
          id: group.id,
          name: group.name,
          leaderName: leader?.name ?? "Unknown Leader",
          memberNames,
          memberCount: memberNames.length,
          status: acknowledgement ? "SUBMITTED" : "PENDING",
          acknowledgedAt: acknowledgement?.acknowledgedAt ?? null,
        };
      });
  }, [assignment, groups, acknowledgements, users]);

  const filteredRows = useMemo(() => {
    return studentRows.filter((row) => {
      const matchesSearch =
        row.student.name.toLowerCase().includes(search.toLowerCase()) ||
        row.student.email.toLowerCase().includes(search.toLowerCase());

      const matchesFilter = filter === "ALL" || row.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [studentRows, search, filter]);

  if (!assignment || !isOwner) {
    return (
      <Card className="dashboard-card !rounded-xl">
        <Empty description="Assignment not found or access denied">
          <Button onClick={() => navigate("/admin/assignments")}>
            Back to Assignments
          </Button>
        </Empty>
      </Card>
    );
  }

  const total = studentRows.length;

  const submitted = studentRows.filter(
    (row) => row.status === "SUBMITTED",
  ).length;

  const pending = total - submitted;

  const percentage = total > 0 ? Math.round((submitted / total) * 100) : 0;

  const isExpired = dayjs(assignment.dueDate).isBefore(dayjs(), "day");

  const isGroupAssignment = assignment.submissionType === "GROUP";

  const groupSubmitted = groupRows.filter(
    (group) => group.status === "SUBMITTED",
  ).length;

  const groupPending = groupRows.length - groupSubmitted;

  const groupPercentage = groupRows.length
    ? Math.round((groupSubmitted / groupRows.length) * 100)
    : 0;

  const columns: ColumnsType<StudentSubmissionRow> = [
    {
      title: "Student",
      key: "student",
      render: (_, record) => (
        <div className="min-w-[180px]">
          <Text strong className="block">
            {record.student.name}
          </Text>

          <Text type="secondary" className="text-xs">
            {record.student.email}
          </Text>
        </div>
      ),
    },
    {
      title: "Submission Status",
      dataIndex: "status",
      key: "status",
      render: (status: string) => (
        <Tag color={status === "SUBMITTED" ? "success" : "warning"}>
          {status}
        </Tag>
      ),
    },
    {
      title: "Submitted On",
      dataIndex: "submittedAt",
      key: "submittedAt",
      render: (date: string | null) => (
        <Text type="secondary" className="text-xs">
          {date ? dayjs(date).format("DD MMM YYYY, hh:mm A") : "Not submitted"}
        </Text>
      ),
    },
  ];

  const groupColumns: ColumnsType<GroupSubmissionRow> = [
    {
      title: "Group",
      key: "group",
      render: (_, record) => (
        <div>
          <Text strong className="block">
            {record.name}
          </Text>
          <Text type="secondary" className="text-xs">
            {record.memberCount} Members
          </Text>
        </div>
      ),
    },
    {
      title: "Group Leader",
      dataIndex: "leaderName",
      key: "leaderName",
    },
    {
      title: "Members",
      key: "members",
      render: (_, record) => (
        <div className="flex flex-wrap gap-1">
          {record.memberNames.map((name, index) => (
            <Tag key={`${record.id}-${index}`}>{name}</Tag>
          ))}
        </div>
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: string) => (
        <Tag color={status === "SUBMITTED" ? "success" : "warning"}>
          {status === "SUBMITTED" ? "Submitted" : "Pending"}
        </Tag>
      ),
    },
    {
      title: "Acknowledged On",
      dataIndex: "acknowledgedAt",
      key: "acknowledgedAt",
      render: (date: string | null) => (
        <Text type="secondary" className="text-xs">
          {date
            ? dayjs(date).format("DD MMM YYYY, hh:mm A")
            : "Not acknowledged"}
        </Text>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Back button and heading */}
      <div>
        <Button
          type="text"
          icon={<ArrowLeft size={17} />}
          onClick={() => navigate("/admin/assignments")}
          className="!pl-0 !text-[#8965D5] mb-3"
        >
          Back to Assignments
        </Button>

        <div className="flex flex-wrap justify-between items-start gap-3">
          <div>
            <Title level={2} className="!mb-1">
              {assignment.title}
            </Title>

            <Text type="secondary">
              Assignment details and student submission tracking.
            </Text>
          </div>

          <Button
            type="primary"
            icon={<ExternalLink size={16} />}
            href={assignment.driveLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open Drive
          </Button>
        </div>
      </div>

      {/* Statistics */}
      <Row gutter={[16, 16]}>
        <Col xs={12} xl={6}>
          <StatCard
            title={isGroupAssignment ? "Assigned Groups" : "Assigned Students"}
            value={isGroupAssignment ? groupRows.length : total}
            icon={<Users size={21} />}
            color="#8965D5"
          />
        </Col>

        <Col xs={12} xl={6}>
          <StatCard
            title="Submitted"
            value={isGroupAssignment ? groupSubmitted : submitted}
            icon={<CheckCircle2 size={21} />}
            color="#43A987"
          />
        </Col>

        <Col xs={12} xl={6}>
          <StatCard
            title="Pending"
            value={isGroupAssignment ? groupPending : pending}
            icon={<Clock3 size={21} />}
            color="#E6A23C"
          />
        </Col>

        <Col xs={12} xl={6}>
          <StatCard
            title="Completion"
            value={isGroupAssignment ? groupPercentage : percentage}
            icon={<CheckCircle2 size={21} />}
            color="#438BCB"
            subtitle="Percentage completed"
          />
        </Col>
      </Row>

      {/* Assignment information */}
      <Row gutter={[20, 20]}>
        <Col xs={24} xl={15}>
          <Card className="dashboard-card !rounded-xl">
            <Title level={4}>Assignment Information</Title>

            <Text type="secondary" className="block mb-4">
              {assignment.description}
            </Text>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <CalendarDays size={18} className="text-[#8965D5]" />

                <div>
                  <Text type="secondary" className="block text-xs">
                    Submission Deadline
                  </Text>

                  <Text strong>
                    {dayjs(assignment.dueDate).format("DD MMM YYYY")}
                  </Text>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Users size={18} className="text-[#8965D5]" />

                <div>
                  <Text type="secondary" className="block text-xs">
                    Assigned Students
                  </Text>

                  <Text strong>{total} Students</Text>
                </div>
              </div>

              <div>
                <Text type="secondary" className="block text-xs mb-2">
                  Assignment Status
                </Text>

                <Tag color={isExpired ? "error" : "success"}>
                  {isExpired ? "Deadline Passed" : "Active"}
                </Tag>
              </div>
            </div>
          </Card>
        </Col>

        <Col xs={24} xl={9}>
          <Card className="dashboard-card !rounded-xl h-full">
            <Title level={4}>Submission Progress</Title>

            <div className="flex justify-center py-4">
              <Progress
                type="circle"
                percent={percentage}
                size={130}
                strokeColor="#8965D5"
              />
            </div>

            <Progress
              percent={percentage}
              strokeColor="#43A987"
              showInfo={false}
            />

            <div className="flex justify-between mt-3">
              <Text type="secondary">Completion</Text>
              <Text strong>
                {submitted} / {total}
              </Text>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Student submissions */}
      <Card className="dashboard-card !rounded-xl">
        <div className="mb-5">
          <Title level={4} className="!mb-1">
            {isGroupAssignment ? "Group Submissions" : "Student Submissions"}
          </Title>

          <Text type="secondary" className="text-xs">
            {isGroupAssignment
              ? "Monitor group acknowledgement, leaders and members."
              : "Track individual student submission status and timestamps."}
          </Text>
        </div>

        {isGroupAssignment ? (
          <Table
            rowKey="id"
            columns={groupColumns}
            dataSource={groupRows}
            scroll={{ x: 850 }}
            pagination={{
              pageSize: 8,
              responsive: true,
              showTotal: (count) => `Total ${count} groups`,
            }}
            locale={{
              emptyText: (
                <Empty description="No groups found for this course." />
              ),
            }}
          />
        ) : (
          <>
            <div className="flex flex-col sm:flex-row gap-3 mb-5">
              <Input
                size="large"
                prefix={<Search size={17} />}
                placeholder="Search student name or email..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                allowClear
                className="flex-1"
              />

              <Select
                size="large"
                value={filter}
                onChange={setFilter}
                className="w-full sm:!w-[190px]"
                options={[
                  { label: "All Students", value: "ALL" },
                  { label: "Submitted", value: "SUBMITTED" },
                  { label: "Pending", value: "PENDING" },
                ]}
              />
            </div>

            <Table
              rowKey={(record) => record.student.id}
              columns={columns}
              dataSource={filteredRows}
              scroll={{ x: 650 }}
              pagination={{
                pageSize: 8,
                responsive: true,
                showTotal: (count) => `Total ${count} students`,
              }}
              locale={{
                emptyText: <Empty description="No students found" />,
              }}
            />
          </>
        )}
      </Card>
    </div>
  );
}
