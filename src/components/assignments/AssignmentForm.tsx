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
  dueDate: dayjs.Dayjs;
  driveLink: string;
  targetType: "ALL" | "SELECTED";
  assignedStudentIds: string[];
}

export default function AssignmentForm({ open, onClose, assignment }: Props) {
  const [form] = Form.useForm<AssignmentFormValues>();

  const { currentUser, users, createAssignment, updateAssignment } = useApp();

  // FIX 1: Memoize students to prevent unnecessary re-renders.
  const students = useMemo(
    () => users.filter((user) => user.role === "STUDENT"),
    [users],
  );

  // FIX 2: Watch targetType changes.
  const targetType = Form.useWatch("targetType", form);

  // FIX 3: Initialize form only when the modal opens
  // or the selected assignment changes.
  useEffect(() => {
    if (!open) return;

    if (assignment) {
      form.setFieldsValue({
        title: assignment.title,
        description: assignment.description,
        dueDate: dayjs(assignment.dueDate),
        driveLink: assignment.driveLink,
        targetType: assignment.targetType,
        assignedStudentIds: assignment.assignedStudentIds,
      });
    } else {
      form.resetFields();

      form.setFieldsValue({
        targetType: "ALL",
        assignedStudentIds: students.map((student) => student.id),
      });
    }
  }, [open, assignment, form, students]);

  const handleClose = () => {
    form.resetFields();
    onClose();
  };

  const handleFinish = (values: AssignmentFormValues) => {
    if (!currentUser) return;

    const studentIds =
      values.targetType === "ALL"
        ? students.map((student) => student.id)
        : (values.assignedStudentIds ?? []);

    if (studentIds.length === 0) {
      message.error("Please select at least one student.");
      return;
    }

    const payload: AssignmentInput = {
      title: values.title.trim(),
      description: values.description.trim(),
      dueDate: values.dueDate.toISOString(),
      driveLink: values.driveLink.trim(),
      targetType: values.targetType,
      assignedStudentIds: [...new Set(studentIds)],
    };

    try {
      if (assignment) {
        updateAssignment(assignment.id, payload);

        message.success("Assignment updated successfully!");
      } else {
        createAssignment(payload);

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
            Configure assignment details and student access.
          </Text>
        </div>
      }
      open={open}
      onCancel={handleClose}
      footer={null}
      width={650}
      destroyOnHidden
      styles={{
        body: { paddingTop: 20 },
      }}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        requiredMark="optional"
      >
        <Form.Item
          label="Assignment Title"
          name="title"
          rules={[{ required: true, message: "Enter assignment title." }]}
        >
          <Input size="large" placeholder="e.g. Java Programming Assignment" />
        </Form.Item>

        <Form.Item
          label="Description"
          name="description"
          rules={[{ required: true, message: "Enter assignment description." }]}
        >
          <TextArea
            rows={4}
            placeholder="Describe the assignment requirements..."
            maxLength={1000}
            showCount
          />
        </Form.Item>

        <Form.Item
          label="Google Drive Link"
          name="driveLink"
          rules={[
            { required: true, message: "Enter Google Drive link." },
            { type: "url", message: "Enter a valid URL." },
          ]}
        >
          <Input size="large" placeholder="https://drive.google.com/..." />
        </Form.Item>

        <Form.Item
          label="Submission Deadline"
          name="dueDate"
          rules={[{ required: true, message: "Select a deadline." }]}
        >
          <DatePicker
            className="w-full"
            size="large"
            format="DD MMM YYYY"
            disabledDate={(date) =>
              !assignment && date.isBefore(dayjs(), "day")
            }
          />
        </Form.Item>

        {/* Assignment target */}

        <Form.Item
          label="Assign To"
          name="targetType"
          rules={[{ required: true }]}
        >
          <Select
            size="large"
            options={[
              { label: "All Students", value: "ALL" },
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
                message: "Please select at least one student.",
              },
            ]}
          >
            <Select
              mode="multiple"
              size="large"
              showSearch
              allowClear
              placeholder="Search and select students"
              optionFilterProp="label"
              maxTagCount="responsive"
              options={students.map((student) => ({
                label: `${student.name} (${student.email})`,
                value: student.id,
              }))}
              notFoundContent="No students found"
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
    </Modal>
  );
}
