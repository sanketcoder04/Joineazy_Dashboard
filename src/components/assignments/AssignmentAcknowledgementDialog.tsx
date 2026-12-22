import { useMemo, useState } from "react";
import {
  Alert,
  Button,
  Descriptions,
  Modal,
  Tag,
  Typography,
  message,
} from "antd";
import { ExternalLink, Users, CheckCircle2 } from "lucide-react";
import dayjs from "dayjs";
import { useNavigate } from "react-router-dom";

import { useApp } from "../../hooks/useApp";

const { Text, Title } = Typography;

interface Props {
  assignmentId: string | null;
  open: boolean;
  onClose: () => void;
}

export default function AssignmentAcknowledgementDialog({
  assignmentId,
  open,
  onClose,
}: Props) {
  const navigate = useNavigate();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    currentUser,
    assignments,
    submissions,
    groups,
    users,
    acknowledgements,
    submitAssignment,
    acknowledgeGroupAssignment,
  } = useApp();

  const assignment = assignments.find((item) => item.id === assignmentId);

  const myGroup = useMemo(() => {
    if (!assignment || !currentUser) return undefined;

    return groups.find(
      (group) =>
        group.courseId === assignment.courseId &&
        group.memberIds.includes(currentUser.id),
    );
  }, [assignment, currentUser, groups]);

  if (!assignment || !currentUser) return null;

  const isGroupAssignment = assignment.submissionType === "GROUP";

  const individualSubmission = submissions.find(
    (item) =>
      item.assignmentId === assignment.id && item.studentId === currentUser.id,
  );

  const groupAcknowledgement = myGroup
    ? acknowledgements.find(
        (item) =>
          item.assignmentId === assignment.id && item.groupId === myGroup.id,
      )
    : undefined;

  const leader = groupAcknowledgement
    ? users.find((user) => user.id === groupAcknowledgement.leaderId)
    : undefined;

  const isAcknowledged = isGroupAssignment
    ? Boolean(groupAcknowledgement)
    : individualSubmission?.status === "SUBMITTED";

  const isLeader = myGroup?.leaderId === currentUser.id;

  const isOverdue = dayjs(assignment.dueDate).isBefore(dayjs());

  const handleAcknowledge = () => {
    setLoading(true);

    try {
      const result = isGroupAssignment
        ? myGroup
          ? acknowledgeGroupAssignment(assignment.id, myGroup.id)
          : { success: false, message: "You are not part of a group." }
        : submitAssignment(assignment.id);

      if (!result.success) {
        message.error(result.message ?? "Unable to acknowledge assignment.");
        return;
      }

      message.success(
        isGroupAssignment
          ? "Group assignment acknowledged successfully."
          : "Assignment acknowledged successfully.",
      );

      setConfirmOpen(false);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Modal
        title="Assignment Details"
        open={open}
        onCancel={() => {
          setConfirmOpen(false);
          onClose();
        }}
        footer={null}
        width={620}
        destroyOnHidden
      >
        <div className="space-y-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <Tag color={isGroupAssignment ? "purple" : "blue"}>
                {isGroupAssignment
                  ? "Group Assignment"
                  : "Individual Assignment"}
              </Tag>

              {isAcknowledged ? (
                <Tag color="success" icon={<CheckCircle2 size={12} />}>
                  Acknowledged
                </Tag>
              ) : isOverdue ? (
                <Tag color="error">Overdue</Tag>
              ) : (
                <Tag color="warning">Pending</Tag>
              )}
            </div>

            <Title level={4} className="!mb-2">
              {assignment.title}
            </Title>

            <Text type="secondary">{assignment.description}</Text>
          </div>

          <Descriptions bordered size="small" column={1}>
            <Descriptions.Item label="Deadline">
              <span
                className={isOverdue && !isAcknowledged ? "text-red-500" : ""}
              >
                {dayjs(assignment.dueDate).format("DD MMM YYYY, hh:mm A")}
              </span>
            </Descriptions.Item>

            <Descriptions.Item label="Submission Type">
              {isGroupAssignment ? "Group" : "Individual"}
            </Descriptions.Item>

            <Descriptions.Item label="Resource">
              <a
                href={assignment.driveLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2"
              >
                Open OneDrive Resource <ExternalLink size={14} />
              </a>
            </Descriptions.Item>
          </Descriptions>

          {isGroupAssignment ? (
            <div className="space-y-3">
              <Title level={5} className="!mb-0">
                Group Acknowledgement
              </Title>

              {!myGroup ? (
                <Alert
                  type="warning"
                  showIcon
                  message="You are not part of any group. Create or join one to submit this assignment."
                  action={
                    <Button
                      size="small"
                      type="primary"
                      onClick={() => {
                        onClose();
                        navigate(
                          `/student/groups?courseId=${assignment.courseId}`,
                        );
                      }}
                    >
                      Create or Join Group
                    </Button>
                  }
                />
              ) : groupAcknowledgement ? (
                <Alert
                  type="success"
                  showIcon
                  message={`Acknowledged by ${leader?.name ?? "Group Leader"}`}
                  description={dayjs(
                    groupAcknowledgement.acknowledgedAt,
                  ).format("DD MMM YYYY, hh:mm A")}
                />
              ) : (
                <>
                  <Alert
                    type="info"
                    showIcon
                    message={`Your group: ${myGroup.name}`}
                    description={
                      isLeader
                        ? "You are the group leader. You can acknowledge this assignment on behalf of all group members."
                        : "Only your group leader can acknowledge this assignment."
                    }
                  />

                  <div className="flex items-center gap-2">
                    <Users size={16} className="text-[#8965D5]" />
                    <Text type="secondary">
                      {myGroup.memberIds.length} group members
                    </Text>
                  </div>

                  {!isLeader && (
                    <Text type="secondary" className="text-xs">
                      Waiting for{" "}
                      {users.find((user) => user.id === myGroup.leaderId)
                        ?.name ?? "your group leader"}{" "}
                      to acknowledge.
                    </Text>
                  )}
                </>
              )}
            </div>
          ) : (
            <div>
              <Title level={5} className="!mb-3">
                Your Acknowledgement
              </Title>

              {isAcknowledged ? (
                <Alert
                  type="success"
                  showIcon
                  message="You have acknowledged this assignment."
                  description={
                    individualSubmission?.submittedAt
                      ? dayjs(individualSubmission.submittedAt).format(
                          "DD MMM YYYY, hh:mm A",
                        )
                      : undefined
                  }
                />
              ) : (
                <Alert
                  type="info"
                  showIcon
                  message="Have you submitted your assignment?"
                  description="Open the resource, complete your work, and submit it before confirming here."
                />
              )}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button onClick={onClose}>Close</Button>

            {!isAcknowledged &&
              (!isGroupAssignment || (myGroup && isLeader)) && (
                <Button
                  type="primary"
                  disabled={isOverdue}
                  onClick={() => setConfirmOpen(true)}
                >
                  Yes, I have submitted
                </Button>
              )}
          </div>
        </div>
      </Modal>

      <Modal
        title="Confirm Acknowledgement"
        open={confirmOpen}
        onCancel={() => setConfirmOpen(false)}
        onOk={handleAcknowledge}
        confirmLoading={loading}
        okText="Confirm"
        cancelText="Go Back"
      >
        <Text>
          {isGroupAssignment
            ? "Confirm that your group has submitted this assignment. All group members will see this acknowledgement."
            : "Confirm that you have submitted this assignment using the provided OneDrive resource."}
        </Text>
      </Modal>
    </>
  );
}
