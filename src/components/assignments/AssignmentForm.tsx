import { useEffect, useMemo } from "react";
import {
  Modal,
  Form,
  Input,
  DatePicker,
  Select,
  Button,
  message,
  Typography,
  Radio,
  Alert,
} from "antd";
import dayjs from "dayjs";

import { useApp } from "../../hooks/useApp";
import type { Assignment, AssignmentInput } from "../../types/assignment.types";

const { TextArea } = Input;
const { Text } = Typography;

interface Props {
  open: boolean;
  onClose: () => void;
  assignment?: Assignment | null;
}

interface AssignmentFormValues {
  title: string;
  description: string;
  courseId: string;
  dueDate: dayjs.Dayjs;
  driveLink: string;
  targetType: "ALL" | "SELECTED";
  submissionType: "INDIVIDUAL" | "GROUP";
  assignedStudentIds: string[];
}

export default function AssignmentForm({ open, onClose, assignment }: Props) {
  const [form] = Form.useForm<AssignmentFormValues>();

  const { currentUser, users, courses, createAssignment, updateAssignment } =
    useApp();

  const professorCourses = useMemo(
    () => courses.filter((course) => course.professorId === currentUser?.id),
    [courses, currentUser],
  );

  const selectedCourseId = Form.useWatch("courseId", form);
  const targetType = Form.useWatch("targetType", form);

  const courseStudents = useMemo(() => {
    const selectedCourse = professorCourses.find(
      (course) => course.id === selectedCourseId,
    );

    if (!selectedCourse) return [];

    return users.filter(
      (user) =>
        user.role === "STUDENT" && selectedCourse.studentIds.includes(user.id),
    );
  }, [users, professorCourses, selectedCourseId]);

  useEffect(() => {
    if (!open) return;

    if (assignment) {
      form.setFieldsValue({
        title: assignment.title,
        description: assignment.description,
        courseId: assignment.courseId,
        dueDate: dayjs(assignment.dueDate),
        driveLink: assignment.driveLink,
        targetType: "SELECTED",
        submissionType: assignment.submissionType,
        assignedStudentIds: assignment.assignedStudentIds,
      });
    } else {
      form.resetFields();

      form.setFieldsValue({
        courseId: professorCourses[0]?.id,
        targetType: "ALL",
        submissionType: "INDIVIDUAL",
        assignedStudentIds: [],
      });
    }
  }, [open, assignment, form, professorCourses]);

  const handleClose = () => {
    form.resetFields();
    onClose();
  };

  const handleFinish = (values: AssignmentFormValues) => {
    if (!currentUser) return;

    const selectedCourse = professorCourses.find(
      (course) => course.id === values.courseId,
    );

    if (!selectedCourse) {
      message.error("Please select a valid course.");
      return;
    }

    const studentIds =
      values.targetType === "ALL"
        ? selectedCourse.studentIds
        : (values.assignedStudentIds ?? []);

    const validStudentIds = studentIds.filter((id) =>
      selectedCourse.studentIds.includes(id),
    );

    if (validStudentIds.length === 0) {
      message.error("Select at least one student from this course.");
      return;
    }

    const payload: AssignmentInput = {
      title: values.title.trim(),
      description: values.description.trim(),
      courseId: values.courseId,
      dueDate: values.dueDate.toISOString(),
      driveLink: values.driveLink.trim(),
      submissionType: values.submissionType,
      assignedStudentIds: [...new Set(validStudentIds)],
    };

    try {
      if (assignment) {
        const result = updateAssignment(assignment.id, payload);

        if (!result.success) {
          message.error(result.message ?? "Unable to update assignment.");
          return;
        }

        message.success("Assignment updated successfully!");
      } else {
        const result = createAssignment(payload);

        if (!result) {
          message.error("Unable to create assignment.");
          return;
        }

        message.success("Assignment created successfully!");
      }

      handleClose();
    } catch (error) {
      console.error("Assignment error:", error);
      message.error("Unable to save assignment.");
    }
  };

  return (
    <Modal
      title={
        <div>
          <Text strong className="text-lg">
            {assignment ? "Edit Assignment" : "Create Assignment"}
          </Text>
          <Text type="secondary" className="block text-xs font-normal">
            Configure course, submission type, deadline and student access.
          </Text>
        </div>
      }
      open={open}
      onCancel={handleClose}
      footer={null}
      width={650}
      destroyOnHidden
    >
      {professorCourses.length === 0 ? (
        <Alert
          type="warning"
          showIcon
          message="No courses available"
          description="You need to have a course assigned to your professor account before creating assignments."
        />
      ) : (
        <Form
          form={form}
          layout="vertical"
          onFinish={handleFinish}
          requiredMark="optional"
        >
          <Form.Item
            label="Assignment Title"
            name="title"
            rules={[
              { required: true, message: "Enter assignment title." },
              { max: 100, message: "Title cannot exceed 100 characters." },
            ]}
          >
            <Input
              size="large"
              placeholder="e.g. Java Programming Assignment"
            />
          </Form.Item>

          <Form.Item
            label="Description"
            name="description"
            rules={[
              { required: true, message: "Enter assignment description." },
            ]}
          >
            <TextArea
              rows={3}
              placeholder="Describe the assignment requirements..."
              maxLength={1000}
              showCount
            />
          </Form.Item>

          <Form.Item
            label="Course"
            name="courseId"
            rules={[{ required: true, message: "Select a course." }]}
          >
            <Select
              size="large"
              placeholder="Select course"
              options={professorCourses.map((course) => ({
                label: `${course.title} (${course.code})`,
                value: course.id,
              }))}
              onChange={() => {
                form.setFieldValue("targetType", "ALL");
                form.setFieldValue("assignedStudentIds", []);
              }}
            />
          </Form.Item>

          <Form.Item
            label="Submission Type"
            name="submissionType"
            rules={[{ required: true }]}
          >
            <Radio.Group
              optionType="button"
              buttonStyle="solid"
              options={[
                { label: "Individual", value: "INDIVIDUAL" },
                { label: "Group", value: "GROUP" },
              ]}
            />
          </Form.Item>

          <Alert
            className="mb-4"
            type="info"
            showIcon
            message="Group assignment"
            description="For group assignments, the group leader acknowledges submission on behalf of all group members."
          />

          <Form.Item
            label="OneDrive Resource Link"
            name="driveLink"
            rules={[
              { required: true, message: "Enter OneDrive resource link." },
              { type: "url", message: "Enter a valid URL." },
              {
                validator: async (_, value: string | undefined) => {
                  if (!value) return;

                  if (!/^https?:\/\//i.test(value)) {
                    throw new Error("Use a valid HTTP or HTTPS URL.");
                  }
                },
              },
            ]}
          >
            <Input size="large" placeholder="https://onedrive.live.com/..." />
          </Form.Item>

          <Form.Item
            label="Submission Deadline"
            name="dueDate"
            rules={[{ required: true, message: "Select a deadline." }]}
          >
            <DatePicker
              className="w-full"
              size="large"
              showTime={{ format: "hh:mm A" }}
              format="DD MMM YYYY, hh:mm A"
              disabledDate={(date) =>
                !assignment && date.isBefore(dayjs(), "day")
              }
            />
          </Form.Item>

          <Form.Item
            label="Assign To"
            name="targetType"
            rules={[{ required: true }]}
          >
            <Select
              size="large"
              options={[
                { label: "All Students in Course", value: "ALL" },
                { label: "Selected Students", value: "SELECTED" },
              ]}
            />
          </Form.Item>

          {targetType === "SELECTED" && (
            <Form.Item
              label="Select Students"
              name="assignedStudentIds"
              rules={[
                {
                  required: true,
                  message: "Select at least one student.",
                },
              ]}
            >
              <Select
                mode="multiple"
                size="large"
                showSearch
                allowClear
                placeholder="Search students in this course"
                optionFilterProp="label"
                maxTagCount="responsive"
                options={courseStudents.map((student) => ({
                  label: `${student.name} (${student.email})`,
                  value: student.id,
                }))}
                notFoundContent="No students enrolled in this course"
              />
            </Form.Item>
          )}

          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-4">
            <Button size="large" onClick={handleClose}>
              Cancel
            </Button>

            <Button type="primary" size="large" htmlType="submit">
              {assignment ? "Save Changes" : "Create Assignment"}
            </Button>
          </div>
        </Form>
      )}
    </Modal>
  );
}
