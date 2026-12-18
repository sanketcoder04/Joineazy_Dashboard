
import { useState } from "react";

import {
  Modal,
  Button,
  Typography,
  message,
} from "antd";

import { useApp } from "../../hooks/useApp";

const { Text } = Typography;

interface Props {
  assignmentId: string;
  open: boolean;
  onClose: () => void;
}

export default function SubmissionDialog({
  assignmentId,
  open,
  onClose,
}: Props) {
  const { currentUser, submitAssignment } = useApp();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = () => {
    if (!currentUser) return;

    setLoading(true);

    try {
      submitAssignment(assignmentId, currentUser.id);

      message.success("Assignment submitted successfully!");

      setConfirmOpen(false);
      onClose();
    } catch {
      message.error("Unable to submit assignment.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Modal
        title="Confirm Assignment Submission"
        open={open && !confirmOpen}
        onCancel={onClose}
        footer={[
          <Button key="cancel" onClick={onClose}>
            Cancel
          </Button>,
          <Button
            key="continue"
            type="primary"
            onClick={() => setConfirmOpen(true)}
          >
            Yes, Continue
          </Button>,
        ]}
      >
        <Text>
          Have you completed and submitted this assignment
          using the provided Google Drive link?
        </Text>
      </Modal>

      <Modal
        title="Final Confirmation"
        open={confirmOpen}
        onCancel={() => setConfirmOpen(false)}
        footer={[
          <Button
            key="back"
            onClick={() => setConfirmOpen(false)}
          >
            Go Back
          </Button>,
          <Button
            key="confirm"
            type="primary"
            loading={loading}
            onClick={handleSubmit}
          >
            Confirm Submission
          </Button>,
        ]}
      >
        <Text>
          Are you sure you have submitted your assignment?
          Once confirmed, the assignment will be marked as submitted.
        </Text>
      </Modal>
    </>
  );
}
