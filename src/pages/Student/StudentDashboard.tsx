import { useMemo, useState } from "react";

import {
  Row,
  Col,
  Card,
  Typography,
  Progress,
  Tag,
  Empty,
  Avatar,
  Divider,
  Button,
} from "antd";

import {
  BookOpen,
  CheckCircle2,
  Clock3,
  AlertCircle,
  CalendarDays,
  GraduationCap,
} from "lucide-react";

import dayjs from "dayjs";
import { useNavigate } from "react-router-dom";

import { useApp } from "../../hooks/useApp";

import StatCard from "../../components/common/StatCard";
import SectionHeader from "../../components/common/SectionHeader";
import AssignmentTable from "../../components/assignments/AssignmentTable";
import SubmissionDialog from "../../components/assignments/SubmissionDialog";

const { Title, Text } = Typography;

export default function StudentDashboard() {
  const { currentUser, courses, assignments, submissions } = useApp();

  const navigate = useNavigate();

  const [selectedAssignment, setSelectedAssignment] = useState<string | null>(
    null,
  );

  if (!currentUser) return null;

  // eslint-disable-next-line react-hooks/rules-of-hooks
  const myAssignments = useMemo(
    () =>
      assignments.filter((assignment) =>
        assignment.assignedStudentIds.includes(currentUser.id),
      ),
    [assignments, currentUser.id],
  );

  // eslint-disable-next-line react-hooks/rules-of-hooks
  const mySubmissions = useMemo(
    () =>
      myAssignments.map((assignment) => ({
        assignment,
        submission: submissions.find(
          (item) =>
            item.assignmentId === assignment.id &&
            item.studentId === currentUser.id,
        ),
      })),
    [myAssignments, submissions, currentUser.id],
  );

  const total = myAssignments.length;

  const submitted = mySubmissions.filter(
    (item) => item.submission?.status === "SUBMITTED",
  ).length;

  const pending = total - submitted;

  const overdue = mySubmissions.filter(
    (item) =>
      item.submission?.status !== "SUBMITTED" &&
      dayjs(item.assignment.dueDate).isBefore(dayjs(), "day"),
  ).length;

  const percentage = total > 0 ? Math.round((submitted / total) * 100) : 0;

  const upcoming = mySubmissions
    .filter(
      (item) =>
        item.submission?.status !== "SUBMITTED" &&
        !dayjs(item.assignment.dueDate).isBefore(dayjs(), "day"),
    )
    .sort(
      (a, b) =>
        dayjs(a.assignment.dueDate).valueOf() -
        dayjs(b.assignment.dueDate).valueOf(),
    )
    .slice(0, 3);

  const recentAssignments = [...mySubmissions]
    .sort(
      (a, b) =>
        dayjs(b.assignment.createdAt).valueOf() -
        dayjs(a.assignment.createdAt).valueOf(),
    )
    .slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Welcome section */}
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <Title level={2} className="!mb-1 !mt-3">
            Welcome back, {currentUser.name.split(" ")[0]}!
          </Title>

          <Text type="secondary">
            Here's your learning progress and assignments.
          </Text>
        </div>

        <Button
          type="primary"
          icon={<BookOpen size={16} />}
          onClick={() => navigate("/student/assignments")}
        >
          View Assignments
        </Button>
      </div>

      {/* Statistics */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} xl={6}>
          <StatCard
            title="Total Assignments"
            value={total}
            icon={<BookOpen size={21} />}
            color="#8965D5"
          />
        </Col>

        <Col xs={24} sm={12} xl={6}>
          <StatCard
            title="Submitted"
            value={submitted}
            icon={<CheckCircle2 size={21} />}
            color="#43A987"
          />
        </Col>

        <Col xs={24} sm={12} xl={6}>
          <StatCard
            title="Pending"
            value={pending}
            icon={<Clock3 size={21} />}
            color="#E6A23C"
          />
        </Col>

        <Col xs={24} sm={12} xl={6}>
          <StatCard
            title="Overdue"
            value={overdue}
            icon={<AlertCircle size={21} />}
            color="#E46B79"
          />
        </Col>
      </Row>

      {/* Enrolled Courses */}
      <div className="space-y-4">
        <SectionHeader
          title="My Courses"
          subtitle="Courses you're enrolled in this semester"
          actionLabel="View Assignments"
          onAction={() => navigate("/student/assignments")}
        />

        {courses.filter((course) => course.studentIds.includes(currentUser.id))
          .length === 0 ? (
          <Card className="dashboard-card">
            <Empty description="You are not enrolled in any courses yet." />
          </Card>
        ) : (
          <Row gutter={[16, 16]}>
            {courses
              .filter((course) => course.studentIds.includes(currentUser.id))
              .map((course) => {
                const courseAssignments = myAssignments.filter(
                  (assignment) => assignment.courseId === course.id,
                );

                const completed = courseAssignments.filter((assignment) =>
                  submissions.some(
                    (submission) =>
                      submission.assignmentId === assignment.id &&
                      submission.studentId === currentUser.id &&
                      submission.status === "SUBMITTED",
                  ),
                ).length;

                const progress = courseAssignments.length
                  ? Math.round((completed / courseAssignments.length) * 100)
                  : 0;

                return (
                  <Col xs={24} sm={12} xl={8} key={course.id}>
                    <Card
                      hoverable
                      className="dashboard-card h-full"
                      onClick={() =>
                        navigate(`/student/assignments?courseId=${course.id}`)
                      }
                    >
                      <div className="flex items-start justify-between">
                        <div className="w-11 h-11 rounded-xl bg-[#F1EDFA] text-[#8965D5] flex items-center justify-center">
                          <BookOpen size={21} />
                        </div>

                        <Tag color="purple">{course.code}</Tag>
                      </div>

                      <Title level={5} className="!mt-4 !mb-1">
                        {course.title}
                      </Title>

                      <Text type="secondary" className="text-xs">
                        {course.description}
                      </Text>

                      <div className="mt-5">
                        <div className="flex justify-between mb-2">
                          <Text type="secondary" className="text-xs">
                            Assignment progress
                          </Text>
                          <Text strong className="text-xs">
                            {completed}/{courseAssignments.length}
                          </Text>
                        </div>

                        <Progress
                          percent={progress}
                          size="small"
                          strokeColor="#8965D5"
                        />
                      </div>

                      <Button
                        type="link"
                        className="!px-0 !mt-2"
                        onClick={(event) => {
                          event.stopPropagation();
                          navigate(
                            `/student/assignments?courseId=${course.id}`,
                          );
                        }}
                      >
                        View Course Assignments →
                      </Button>
                    </Card>
                  </Col>
                );
              })}
          </Row>
        )}
      </div>

      {/* Main content */}
      <Row gutter={[20, 20]}>
        {/* Left column */}
        <Col xs={24} xl={16}>
          <div className="space-y-5">
            {/* Recent assignments */}
            <Card
              className="dashboard-card !rounded-xl"
              styles={{ body: { padding: 20 } }}
            >
              <SectionHeader
                title="Assignments"
                subtitle="Your recently assigned tasks"
                actionLabel="View All"
                onAction={() => navigate("/student/assignments")}
              />

              {recentAssignments.length === 0 ? (
                <Empty
                  description="No assignments assigned yet"
                  className="py-8"
                />
              ) : (
                <AssignmentTable
                  assignments={recentAssignments.map(
                    ({ assignment, submission }) => ({
                      assignment,
                      status: submission?.status ?? "PENDING",
                    }),
                  )}
                  onSubmit={setSelectedAssignment}
                  isPaginated={false}
                />
              )}
            </Card>

            {/* Overall progress */}
            <Card
              className="dashboard-card !rounded-xl"
              styles={{ body: { padding: 20 } }}
            >
              <SectionHeader
                title="Learning Progress"
                subtitle="Your overall assignment completion"
              />

              <div className="flex flex-col sm:flex-row items-center gap-6">
                <Progress
                  type="circle"
                  percent={percentage}
                  size={120}
                  strokeColor="#8965D5"
                  railColor="#EEEAF5"
                  format={(value) => (
                    <span className="text-2xl font-bold text-[#292638]">
                      {value}%
                    </span>
                  )}
                />

                <div className="flex-1 w-full space-y-4">
                  <div className="flex justify-between">
                    <Text type="secondary">Submitted</Text>
                    <Text strong>{submitted} assignments</Text>
                  </div>

                  <Progress
                    percent={percentage}
                    showInfo={false}
                    strokeColor="#43A987"
                    size="small"
                  />

                  <div className="flex justify-between">
                    <Text type="secondary">Pending</Text>
                    <Text strong>{pending} assignments</Text>
                  </div>

                  <Progress
                    percent={total ? Math.round((pending / total) * 100) : 0}
                    showInfo={false}
                    strokeColor="#E6A23C"
                    size="small"
                  />
                </div>
              </div>
            </Card>
          </div>
        </Col>

        {/* Right column */}
        <Col xs={24} xl={8}>
          <div className="space-y-5">
            {/* Profile card */}
            <Card
              className="dashboard-card !rounded-xl"
              styles={{ body: { padding: 20 } }}
            >
              <div className="flex flex-col items-center text-center">
                <Avatar
                  size={76}
                  style={{
                    background: "#8965D5",
                    fontSize: 27,
                  }}
                >
                  {currentUser.name.charAt(0).toUpperCase()}
                </Avatar>

                <Title level={5} className="!mb-1 !mt-3">
                  {currentUser.name}
                </Title>

                <Text type="secondary" className="text-xs">
                  {currentUser.email}
                </Text>

                <Tag color="purple" className="!mt-3">
                  <GraduationCap size={12} className="inline mr-1" />
                  Student
                </Tag>
              </div>

              <Divider />

              <div className="flex justify-between text-sm">
                <Text type="secondary">Assignments</Text>
                <Text strong>{total}</Text>
              </div>

              <div className="flex justify-between text-sm mt-3">
                <Text type="secondary">Completion rate</Text>
                <Text strong>{percentage}%</Text>
              </div>
            </Card>

            {/* Upcoming deadlines */}
            <Card
              className="dashboard-card !rounded-xl"
              styles={{ body: { padding: 20 } }}
            >
              <SectionHeader
                title="Upcoming Deadlines"
                subtitle="Don't miss your submissions"
              />

              {upcoming.length === 0 ? (
                <Empty
                  description="No upcoming deadlines"
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              ) : (
                <div className="space-y-4">
                  {upcoming.map(({ assignment }) => (
                    <div key={assignment.id} className="flex gap-3 items-start">
                      <div className="w-10 h-10 rounded-lg bg-[#F1EDFA] text-[#8965D5] flex items-center justify-center shrink-0">
                        <CalendarDays size={18} />
                      </div>

                      <div className="flex-1 min-w-0">
                        <Text strong className="block text-sm">
                          {assignment.title}
                        </Text>

                        <Text type="secondary" className="text-xs">
                          {dayjs(assignment.dueDate).format("DD MMM YYYY")}
                        </Text>
                      </div>

                      <Tag
                        color={
                          dayjs(assignment.dueDate).diff(dayjs(), "day") <= 2
                            ? "warning"
                            : "processing"
                        }
                      >
                        {dayjs(assignment.dueDate).diff(dayjs(), "day") === 0
                          ? "Today"
                          : `${dayjs(assignment.dueDate).diff(
                              dayjs(),
                              "day",
                            )} days`}
                      </Tag>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </Col>
      </Row>

      {/* Submission confirmation */}
      {selectedAssignment && (
        <SubmissionDialog
          assignmentId={selectedAssignment}
          open
          onClose={() => setSelectedAssignment(null)}
        />
      )}
    </div>
  );
}
