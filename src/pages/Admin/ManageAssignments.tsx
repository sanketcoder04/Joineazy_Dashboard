import { useMemo, useState } from "react";
import {
  Table,
  Button,
  Input,
  Select,
  Tag,
  Space,
  Typography,
  Popconfirm,
  Tooltip,
  message,
  Empty,
} from "antd";

import type { ColumnsType } from "antd/es/table";

import { Plus, Search, Pencil, Trash2, Eye, CalendarDays } from "lucide-react";

import dayjs from "dayjs";
import { useNavigate, useSearchParams } from "react-router-dom";

import { useApp } from "../../hooks/useApp";

import AssignmentForm from "../../components/assignments/AssignmentForm";

import type { Assignment } from "../../types/assignment.types";

const { Title, Text } = Typography;

export default function ManageAssignments() {
  const { currentUser, assignments, submissions, courses, deleteAssignment } =
    useApp();

  const [courseFilter, setCourseFilter] = useState("ALL");

  const [searchParams] = useSearchParams();
  const courseId = searchParams.get("courseId");

  const selectedCourse = courses.find((course) => course.id === courseId);

  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [formOpen, setFormOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(
    null,
  );

  const myAssignments = useMemo(() => {
    if (!currentUser) return [];

    return assignments
      .filter(
        (item) =>
          item.createdBy === currentUser.id &&
          (!courseId || item.courseId === courseId),
      )
      .filter(
        (item) => courseFilter === "ALL" || item.courseId === courseFilter,
      )
      .filter((item) => {
        const matchesSearch =
          item.title.toLowerCase().includes(search.toLowerCase()) ||
          item.description.toLowerCase().includes(search.toLowerCase());

        const completedCount = submissions.filter(
          (submission) =>
            submission.assignmentId === item.id &&
            submission.status === "SUBMITTED",
        ).length;

        const pendingCount = item.assignedStudentIds.length - completedCount;

        const matchesFilter =
          filter === "ALL" ||
          (filter === "ACTIVE" &&
            !dayjs(item.dueDate).isBefore(dayjs(), "day")) ||
          (filter === "EXPIRED" &&
            dayjs(item.dueDate).isBefore(dayjs(), "day")) ||
          (filter === "COMPLETED" &&
            pendingCount === 0 &&
            item.assignedStudentIds.length > 0);

        return matchesSearch && matchesFilter;
      })
      .sort(
        (a, b) => dayjs(b.createdAt).valueOf() - dayjs(a.createdAt).valueOf(),
      );
  }, [
    assignments,
    submissions,
    currentUser,
    search,
    filter,
    courseId,
    courseFilter,
  ]);

  const handleDelete = (id: string) => {
    try {
      deleteAssignment(id);
      message.success("Assignment deleted successfully.");
    } catch {
      message.error("Unable to delete assignment.");
    }
  };

  const columns: ColumnsType<Assignment> = [
    {
      title: "Assignment Details",
      key: "details",
      width: 260,
      render: (_, record) => (
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#F1EDFA] text-[#8965D5] flex items-center justify-center shrink-0">
            <CalendarDays size={19} />
          </div>

          <div className="min-w-0">
            <Text strong className="block">
              {record.title}
            </Text>

            <Text type="secondary" className="text-xs" ellipsis>
              {record.description}
            </Text>
          </div>
        </div>
      ),
    },
    {
      title: "Course",
      key: "course",
      width: 160,
      render: (_, record) => {
        const course = courses.find((item) => item.id === record.courseId);

        return (
          <div>
            <Text strong className="block text-xs">
              {course?.title ?? "Unknown Course"}
            </Text>
            <Text type="secondary" className="text-xs">
              {course?.code ?? ""}
            </Text>
          </div>
        );
      },
    },
    {
      title: "Submission Type",
      key: "submissionType",
      width: 140,
      render: (_, record) => (
        <Tag color={record.submissionType === "GROUP" ? "purple" : "blue"}>
          {record.submissionType}
        </Tag>
      ),
    },
    {
      title: "Students",
      key: "students",
      width: 100,
      render: (_, record) => (
        <Tag color="purple">{record.assignedStudentIds.length} Students</Tag>
      ),
    },
    {
      title: "Deadline",
      dataIndex: "dueDate",
      key: "dueDate",
      width: 130,
      render: (date: string) => (
        <Text className="text-xs">{dayjs(date).format("DD MMM YYYY")}</Text>
      ),
    },
    {
      title: "Progress",
      key: "progress",
      width: 130,
      render: (_, record) => {
        const completed = submissions.filter(
          (item) =>
            item.assignmentId === record.id && item.status === "SUBMITTED",
        ).length;

        const total = record.assignedStudentIds.length;

        return (
          <div>
            <Text strong className="text-xs">
              {completed}/{total}
            </Text>

            <div className="w-full h-1.5 bg-[#EEEAF5] rounded-full mt-1 overflow-hidden">
              <div
                className="h-full bg-[#8965D5] rounded-full"
                style={{
                  width: `${total ? (completed / total) * 100 : 0}%`,
                }}
              />
            </div>
          </div>
        );
      },
    },
    {
      title: "Status",
      key: "status",
      width: 110,
      render: (_, record) => {
        const completed = submissions.filter(
          (item) =>
            item.assignmentId === record.id && item.status === "SUBMITTED",
        ).length;

        const total = record.assignedStudentIds.length;

        if (dayjs(record.dueDate).isBefore(dayjs(), "day")) {
          return <Tag color="error">Expired</Tag>;
        }

        if (total > 0 && completed === total) {
          return <Tag color="success">Completed</Tag>;
        }

        return <Tag color="processing">Active</Tag>;
      },
    },
    {
      title: "Actions",
      key: "actions",
      fixed: "right",
      width: 125,
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="View details">
            <Button
              type="text"
              icon={<Eye size={16} />}
              onClick={() => navigate(`/admin/assignments/${record.id}`)}
            />
          </Tooltip>

          <Tooltip title="Edit assignment">
            <Button
              type="text"
              icon={<Pencil size={16} />}
              onClick={() => {
                setEditingAssignment(record);
                setFormOpen(true);
              }}
            />
          </Tooltip>

          <Popconfirm
            title="Delete this assignment?"
            description="Its associated submission records will also be deleted."
            okText="Delete"
            cancelText="Cancel"
            okButtonProps={{ danger: true }}
            onConfirm={() => handleDelete(record.id)}
          >
            <Tooltip title="Delete assignment">
              <Button danger type="text" icon={<Trash2 size={16} />} />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <Title level={2} className="!mb-1 pt-3">
            {selectedCourse
              ? `${selectedCourse.title} - Assignments`
              : "Manage Assignments"}
          </Title>

          <Text type="secondary">
            {selectedCourse
              ? `Manage assignments for ${selectedCourse.code}.`
              : "Create, organize and monitor student assignments."}
          </Text>
        </div>

        <Button
          type="primary"
          size="large"
          icon={<Plus size={17} />}
          onClick={() => {
            setEditingAssignment(null);
            setFormOpen(true);
          }}
        >
          Create Assignment
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Input
          size="large"
          prefix={<Search size={17} />}
          placeholder="Search assignments..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          allowClear
          className="flex-1"
        />

        <Select
          size="large"
          value={filter}
          onChange={setFilter}
          className="w-full sm:!w-[200px]"
          options={[
            { label: "All Assignments", value: "ALL" },
            { label: "Active", value: "ACTIVE" },
            { label: "Expired", value: "EXPIRED" },
            { label: "Completed", value: "COMPLETED" },
          ]}
        />
        <Select
          size="large"
          value={courseFilter}
          onChange={setCourseFilter}
          className="w-full sm:!w-[220px]"
          options={[
            { label: "All Courses", value: "ALL" },
            ...courses
              .filter((course) => course.professorId === currentUser?.id)
              .map((course) => ({
                label: course.title,
                value: course.id,
              })),
          ]}
        />
      </div>

      {/* Assignment table */}
      <div className="flex justify-between items-center mb-5">
        <div>
          <Title level={4} className="!mb-1">
            All Assignments
          </Title>

          <Text type="secondary" className="text-xs">
            {myAssignments.length} assignments found
          </Text>
        </div>
      </div>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={myAssignments}
        scroll={{ x: 900 }}
        pagination={{
          pageSize: 10,
          responsive: true,
        }}
        locale={{
          emptyText: <Empty description="No assignments found" />,
        }}
        className="dashboard-card !rounded-xl !overflow-x-hidden !overflow-y-hidden"
      />

      <AssignmentForm
        open={formOpen}
        assignment={editingAssignment}
        onClose={() => {
          setFormOpen(false);
          setEditingAssignment(null);
        }}
      />
    </div>
  );
}
