import { useState } from "react";
import dayjs, { type Dayjs } from "dayjs";
import {
  Alert,
  Button,
  Card,
  DatePicker,
  Divider,
  Empty,
  Form,
  Input,
  List,
  Modal,
  Progress,
  Select,
  Space,
  Tag,
  Typography,
  message,
} from "antd";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  FileText,
  Plus,
  Users,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useApp } from "../../hooks/useApp";
import type { SubmissionType } from "../../types/assignment.types";

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

interface AssignmentFormValues {
  title: string;
  description: string;
  dueDate: Dayjs;
  driveLink: string;
  submissionType: SubmissionType;
}

const CourseWorkspace = () => {
  const {
    currentUser,
    courses,
    assignments,
    submissions,
    groups,
    acknowledgements,
    createAssignment,
    submitAssignment,
    createGroup,
    joinGroup,
    acknowledgeGroupAssignment,
  } = useApp();

  const { courseId } = useParams();
  const navigate = useNavigate();

  const [messageApi, contextHolder] = message.useMessage();
  const [assignmentForm] = Form.useForm<AssignmentFormValues>();
  const [groupForm] = Form.useForm<{ name: string }>();

  const [assignmentModalOpen, setAssignmentModalOpen] = useState(false);
  const [groupModalOpen, setGroupModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const isProfessor = currentUser?.role === "ADMIN";

  const course = courses.find((item) => item.id === courseId);

  if (!course || !currentUser) {
    return (
      <div className="dashboard-content">
        <Card className="dashboard-card">
          <Empty description="Course not found." />
          <div className="mt-4 text-center">
            <Button onClick={() => navigate(-1)}>Go Back</Button>
          </div>
        </Card>
      </div>
    );
  }

  const isEnrolled = course.studentIds.includes(currentUser.id);
  const isCourseProfessor = course.professorId === currentUser.id;

  if ((isProfessor && !isCourseProfessor) || (!isProfessor && !isEnrolled)) {
    return (
      <div className="dashboard-content">
        <Card className="dashboard-card">
          <Empty description="You don't have access to this course." />
          <div className="mt-4 text-center">
            <Button onClick={() => navigate(-1)}>Go Back</Button>
          </div>
        </Card>
      </div>
    );
  }

  const courseAssignments = assignments
    .filter(
      (assignment) =>
        assignment.courseId === course.id &&
        (isProfessor || assignment.assignedStudentIds.includes(currentUser.id)),
    )
    .sort(
      (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime(),
    );

  const courseGroups = groups.filter((group) => group.courseId === course.id);

  const myGroup = courseGroups.find((group) =>
    group.memberIds.includes(currentUser.id),
  );

  const handleCreateAssignment = (values: AssignmentFormValues) => {
    setLoading(true);

    const created = createAssignment({
      title: values.title.trim(),
      description: values.description.trim(),
      dueDate: values.dueDate.toISOString(),
      driveLink: values.driveLink.trim(),
      courseId: course.id,
      submissionType: values.submissionType,
      assignedStudentIds: [...course.studentIds],
    });

    setLoading(false);

    if (!created) {
      messageApi.error("Unable to create assignment.");
      return;
    }

    messageApi.success("Assignment created successfully.");
    assignmentForm.resetFields();
    setAssignmentModalOpen(false);
  };

  const handleCreateGroup = (values: { name: string }) => {
    const result = createGroup(course.id, values.name.trim());

    if (!result.success) {
      messageApi.error(result.message || "Unable to create group.");
      return;
    }

    messageApi.success("Group created successfully. You are the leader.");
    groupForm.resetFields();
    setGroupModalOpen(false);
  };

  const handleJoinGroup = (groupId: string) => {
    const result = joinGroup(groupId);

    if (!result.success) {
      messageApi.error(result.message || "Unable to join group.");
      return;
    }

    messageApi.success("You joined the group successfully.");
  };

  const handleIndividualSubmit = (assignmentId: string) => {
    Modal.confirm({
      title: "Confirm assignment submission",
      content:
        "Are you sure you have submitted this assignment? This action will record your acknowledgement.",
      okText: "Yes, I have submitted",
      cancelText: "Cancel",
      okButtonProps: { type: "primary" },
      onOk: () => {
        const result = submitAssignment(assignmentId);

        if (!result.success) {
          messageApi.error(
            result.message || "Unable to acknowledge submission.",
          );
          return;
        }

        messageApi.success("Your submission has been acknowledged.");
      },
    });
  };

  const handleGroupSubmit = (assignmentId: string, groupId: string) => {
    Modal.confirm({
      title: "Confirm group submission",
      content:
        "As the group leader, confirm that your group has submitted this assignment.",
      okText: "Confirm submission",
      cancelText: "Cancel",
      okButtonProps: { type: "primary" },
      onOk: () => {
        const result = acknowledgeGroupAssignment(assignmentId, groupId);

        if (!result.success) {
          messageApi.error(
            result.message || "Unable to acknowledge group submission.",
          );
          return;
        }

        messageApi.success("Group submission acknowledged.");
      },
    });
  };

  const getAssignmentProgress = (assignmentId: string) => {
    const assignment = courseAssignments.find(
      (item) => item.id === assignmentId,
    );

    if (!assignment) {
      return { completed: 0, total: 0, percent: 0 };
    }

    if (assignment.submissionType === "GROUP") {
      const assignmentAcknowledgements = acknowledgements.filter(
        (acknowledgement) => acknowledgement.assignmentId === assignmentId,
      );

      const completed = assignmentAcknowledgements.reduce(
        (count, acknowledgement) => count + acknowledgement.memberIds.length,
        0,
      );

      const total = assignment.assignedStudentIds.length;

      return {
        completed,
        total,
        percent:
          total > 0 ? Math.min(Math.round((completed / total) * 100), 100) : 0,
      };
    }

    const completed = submissions.filter(
      (submission) =>
        submission.assignmentId === assignmentId &&
        submission.status === "SUBMITTED",
    ).length;

    const total = assignment.assignedStudentIds.length;

    return {
      completed,
      total,
      percent:
        total > 0 ? Math.min(Math.round((completed / total) * 100), 100) : 0,
    };
  };

  const getStudentAssignmentState = (assignmentId: string) => {
    const assignment = courseAssignments.find(
      (item) => item.id === assignmentId,
    );

    if (!assignment) {
      return {
        submitted: false,
        acknowledgement: undefined,
      };
    }

    if (assignment.submissionType === "INDIVIDUAL") {
      const submission = submissions.find(
        (item) =>
          item.assignmentId === assignmentId &&
          item.studentId === currentUser.id,
      );

      return {
        submitted: submission?.status === "SUBMITTED",
        acknowledgement: undefined,
      };
    }

    if (!myGroup) {
      return {
        submitted: false,
        acknowledgement: undefined,
      };
    }

    const acknowledgement = acknowledgements.find(
      (item) =>
        item.assignmentId === assignmentId && item.groupId === myGroup.id,
    );

    return {
      submitted: Boolean(acknowledgement),
      acknowledgement,
    };
  };

  const getDeadlineStatus = (dueDate: string) => {
    const deadline = new Date(dueDate);
    // eslint-disable-next-line react-hooks/purity
    const isOverdue = deadline.getTime() < Date.now();

    return isOverdue ? (
      <Tag color="error" className="rounded-full">
        Overdue
      </Tag>
    ) : (
      <Tag color="success" className="rounded-full">
        Upcoming
      </Tag>
    );
  };

  return (
    <div className="dashboard-content">
      {contextHolder}

      <Button
        type="text"
        icon={<ArrowLeft size={17} />}
        onClick={() => navigate(-1)}
        className="mb-5 !px-0 text-[#89869A]"
      >
        Back to Dashboard
      </Button>

      <Card className="dashboard-card mb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Tag color="purple" className="mb-3 rounded-full">
              {course.code}
            </Tag>

            <Title level={3} className="!mb-2 !text-[#292638]">
              {course.title}
            </Title>

            <Paragraph className="!mb-3 max-w-2xl text-[#89869A]">
              {course.description}
            </Paragraph>

            <Space size={16} wrap>
              <Text className="text-sm text-[#89869A]">
                <Users
                  size={15}
                  className="mr-1 inline-block align-text-bottom"
                />
                {course.studentIds.length} Students
              </Text>

              <Text className="text-sm text-[#89869A]">
                <FileText
                  size={15}
                  className="mr-1 inline-block align-text-bottom"
                />
                {courseAssignments.length} Assignments
              </Text>
            </Space>
          </div>

          {isProfessor ? (
            <Button
              type="primary"
              icon={<Plus size={17} />}
              onClick={() => setAssignmentModalOpen(true)}
            >
              Create Assignment
            </Button>
          ) : (
            <Button
              icon={<Users size={17} />}
              onClick={() => setGroupModalOpen(true)}
            >
              Manage Group
            </Button>
          )}
        </div>
      </Card>

      {!isProfessor && (
        <Card className="dashboard-card mb-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <Title level={5} className="!mb-1 !text-[#292638]">
                My Study Group
              </Title>

              {myGroup ? (
                <>
                  <Text className="text-sm text-[#89869A]">
                    {myGroup.name} · {myGroup.memberIds.length} members
                  </Text>

                  <div className="mt-2">
                    <Tag color="purple" className="rounded-full">
                      Leader:{" "}
                      {myGroup.leaderId === currentUser.id
                        ? "You"
                        : "Group member"}
                    </Tag>
                  </div>
                </>
              ) : (
                <Text className="text-sm text-[#89869A]">
                  You are not part of any group yet.
                </Text>
              )}
            </div>

            <Button
              type="primary"
              ghost
              onClick={() => setGroupModalOpen(true)}
            >
              {myGroup ? "View Groups" : "Create or Join Group"}
            </Button>
          </div>
        </Card>
      )}

      <div className="mb-4">
        <Title level={4} className="!mb-1 !text-[#292638]">
          Assignments
        </Title>

        <Text className="text-sm text-[#89869A]">
          {isProfessor
            ? "Monitor assignment progress and student submissions."
            : "View your assignments and update your submission status."}
        </Text>
      </div>

      {courseAssignments.length === 0 ? (
        <Card className="dashboard-card">
          <Empty
            description={
              isProfessor
                ? "No assignments created for this course yet."
                : "There are no assignments available for this course."
            }
          />
        </Card>
      ) : (
        <div className="space-y-4">
          {courseAssignments.map((assignment) => {
            const progress = getAssignmentProgress(assignment.id);
            const studentState = !isProfessor
              ? getStudentAssignmentState(assignment.id)
              : null;

            const deadline = new Date(assignment.dueDate);
            // eslint-disable-next-line react-hooks/purity
            const isOverdue = deadline.getTime() < Date.now();

            return (
              <Card
                key={assignment.id}
                className="dashboard-card"
                styles={{ body: { padding: 22 } }}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <Title level={5} className="!mb-0 !text-[#292638]">
                        {assignment.title}
                      </Title>

                      <Tag color="purple" className="rounded-full">
                        {assignment.submissionType}
                      </Tag>

                      {getDeadlineStatus(assignment.dueDate)}
                    </div>

                    <Paragraph className="mb-3 text-sm text-[#89869A]">
                      {assignment.description}
                    </Paragraph>

                    <Space size={5} wrap>
                      <CalendarDays size={15} className="text-[#89869A]" />

                      <Text className="text-sm text-[#89869A]">
                        Due: {deadline.toLocaleString()}
                      </Text>
                    </Space>

                    <div className="mt-3">
                      <a
                        href={assignment.driveLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm font-medium text-[#8965D5]"
                      >
                        Open assignment instructions
                        <ExternalLink size={14} />
                      </a>
                    </div>
                  </div>

                  {!isProfessor && studentState && (
                    <div className="min-w-[190px]">
                      {studentState.submitted ? (
                        <Tag color="success" className="rounded-full px-3 py-1">
                          <CheckCircle2
                            size={14}
                            className="mr-1 inline-block align-text-bottom"
                          />
                          Acknowledged
                        </Tag>
                      ) : assignment.submissionType === "GROUP" && !myGroup ? (
                        <Alert
                          type="warning"
                          showIcon
                          message="Group required"
                          description="You are not part of any group. Create or join one to submit this assignment."
                          action={
                            <Button
                              size="small"
                              type="primary"
                              onClick={() => setGroupModalOpen(true)}
                            >
                              Create / Join
                            </Button>
                          }
                          className="max-w-[290px]"
                        />
                      ) : (
                        <Button
                          type="primary"
                          disabled={
                            isOverdue ||
                            (assignment.submissionType === "GROUP" &&
                              myGroup?.leaderId !== currentUser.id)
                          }
                          onClick={() => {
                            if (assignment.submissionType === "GROUP") {
                              if (myGroup) {
                                handleGroupSubmit(assignment.id, myGroup.id);
                              }
                            } else {
                              handleIndividualSubmit(assignment.id);
                            }
                          }}
                        >
                          {assignment.submissionType === "GROUP"
                            ? myGroup?.leaderId === currentUser.id
                              ? "Acknowledge Group"
                              : "Waiting for Leader"
                            : "Yes, I have submitted"}
                        </Button>
                      )}
                    </div>
                  )}
                </div>

                {isProfessor && (
                  <>
                    <Divider className="my-4" />

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-[180px] flex-1">
                        <div className="mb-2 flex justify-between">
                          <Text className="text-xs text-[#89869A]">
                            Submission progress
                          </Text>

                          <Text className="text-xs font-semibold text-[#292638]">
                            {progress.completed}/{progress.total}
                          </Text>
                        </div>

                        <Progress
                          percent={progress.percent}
                          strokeColor="#8965D5"
                          trailColor="#EEEAF4"
                          size="small"
                        />
                      </div>

                      <Space>
                        <Tag color="success">
                          {progress.completed} Submitted
                        </Tag>

                        <Tag color="warning">
                          {Math.max(progress.total - progress.completed, 0)}{" "}
                          Pending
                        </Tag>
                      </Space>
                    </div>
                  </>
                )}

                {!isProfessor && studentState?.acknowledgement && (
                  <div className="mt-4 rounded-lg bg-[#F1EDFA] p-3">
                    <Text className="text-sm text-[#292638]">
                      Acknowledged by{" "}
                      <strong>
                        {studentState.acknowledgement.leaderId ===
                        currentUser.id
                          ? "you"
                          : "your group leader"}
                      </strong>{" "}
                      on{" "}
                      {new Date(
                        studentState.acknowledgement.acknowledgedAt,
                      ).toLocaleString()}
                    </Text>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        title="Create Assignment"
        open={assignmentModalOpen}
        onCancel={() => {
          setAssignmentModalOpen(false);
          assignmentForm.resetFields();
        }}
        footer={null}
        destroyOnHidden
      >
        <Form
          form={assignmentForm}
          layout="vertical"
          onFinish={handleCreateAssignment}
          requiredMark={false}
        >
          <Form.Item
            label="Assignment title"
            name="title"
            rules={[{ required: true, message: "Enter an assignment title." }]}
          >
            <Input size="large" placeholder="e.g. Java Programming Project" />
          </Form.Item>

          <Form.Item
            label="Description"
            name="description"
            rules={[
              {
                required: true,
                message: "Enter an assignment description.",
              },
            ]}
          >
            <TextArea
              rows={4}
              placeholder="Describe the assignment requirements..."
            />
          </Form.Item>

          <Form.Item
            label="Deadline"
            name="dueDate"
            rules={[
              { required: true, message: "Select a deadline." },
              {
                validator: (_, value: Dayjs | undefined) => {
                  if (!value || value.isAfter(dayjs())) {
                    return Promise.resolve();
                  }

                  return Promise.reject(
                    new Error("Deadline must be in the future."),
                  );
                },
              },
            ]}
          >
            <DatePicker
              showTime
              size="large"
              className="w-full"
              format="DD MMM YYYY, hh:mm A"
              disabledDate={(date) => date.isBefore(dayjs().startOf("day"))}
            />
          </Form.Item>

          <Form.Item
            label="OneDrive / Assignment link"
            name="driveLink"
            rules={[
              { required: true, message: "Enter the assignment link." },
              {
                type: "url",
                message: "Enter a valid URL.",
              },
            ]}
          >
            <Input size="large" placeholder="https://..." />
          </Form.Item>

          <Form.Item
            label="Submission type"
            name="submissionType"
            rules={[
              {
                required: true,
                message: "Select a submission type.",
              },
            ]}
          >
            <Select
              size="large"
              placeholder="Select submission type"
              options={[
                { label: "Individual", value: "INDIVIDUAL" },
                { label: "Group", value: "GROUP" },
              ]}
            />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            block
            size="large"
            loading={loading}
          >
            Create Assignment
          </Button>
        </Form>
      </Modal>

      <Modal
        title="Create or Join a Study Group"
        open={groupModalOpen}
        onCancel={() => setGroupModalOpen(false)}
        footer={null}
        destroyOnHidden
      >
        {myGroup && (
          <Alert
            type="success"
            showIcon
            message={`You are a member of ${myGroup.name}`}
            description={`Group members: ${myGroup.memberIds.length}. ${
              myGroup.leaderId === currentUser.id
                ? "You are the group leader."
                : "Only the group leader can acknowledge group assignments."
            }`}
            className="mb-5"
          />
        )}

        {!myGroup && (
          <>
            <Title level={5} className="!text-[#292638]">
              Create a new group
            </Title>

            <Form
              form={groupForm}
              layout="vertical"
              onFinish={handleCreateGroup}
              requiredMark={false}
            >
              <Form.Item
                name="name"
                rules={[
                  {
                    required: true,
                    message: "Enter a group name.",
                  },
                ]}
              >
                <Input size="large" placeholder="Enter group name" />
              </Form.Item>

              <Button type="primary" htmlType="submit" block>
                Create Group
              </Button>
            </Form>

            <Divider>OR JOIN AN EXISTING GROUP</Divider>

            {courseGroups.length === 0 ? (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="No groups have been created yet."
              />
            ) : (
              <List
                dataSource={courseGroups}
                renderItem={(group) => (
                  <List.Item
                    actions={[
                      <Button
                        key="join"
                        size="small"
                        type="primary"
                        disabled={group.memberIds.includes(currentUser.id)}
                        onClick={() => handleJoinGroup(group.id)}
                      >
                        {group.memberIds.includes(currentUser.id)
                          ? "Joined"
                          : "Join"}
                      </Button>,
                    ]}
                  >
                    <List.Item.Meta
                      title={group.name}
                      description={`${group.memberIds.length} members`}
                    />
                  </List.Item>
                )}
              />
            )}
          </>
        )}

        {myGroup && (
          <div className="mt-4">
            <Title level={5} className="!text-[#292638]">
              Available Groups
            </Title>

            <List
              dataSource={courseGroups}
              renderItem={(group) => (
                <List.Item>
                  <List.Item.Meta
                    title={group.name}
                    description={`${group.memberIds.length} members`}
                  />
                  {group.id === myGroup.id && (
                    <Tag color="success">Your Group</Tag>
                  )}
                </List.Item>
              )}
            />
          </div>
        )}
      </Modal>
    </div>
  );
};

export default CourseWorkspace;
