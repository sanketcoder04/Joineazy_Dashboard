import { useMemo, useState } from "react";
import {
  Avatar,
  Button,
  Card,
  Empty,
  Form,
  Input,
  List,
  Modal,
  Select,
  Tag,
  Typography,
  message,
} from "antd";
import { Plus, Users, Crown, UserPlus } from "lucide-react";
import { useSearchParams } from "react-router-dom";

import { useApp } from "../../hooks/useApp";

const { Title, Text } = Typography;

export default function StudentGroups() {
  const { currentUser, courses, groups, users, createGroup, joinGroup } =
    useApp();

  const [searchParams] = useSearchParams();
  const initialCourseId = searchParams.get("courseId");

  const enrolledCourses = useMemo(
    () =>
      courses.filter((course) =>
        course.studentIds.includes(currentUser?.id ?? ""),
      ),
    [courses, currentUser],
  );

  const [courseId, setCourseId] = useState(
    initialCourseId &&
      enrolledCourses.some((course) => course.id === initialCourseId)
      ? initialCourseId
      : (enrolledCourses[0]?.id ?? ""),
  );

  const [createOpen, setCreateOpen] = useState(false);
  const [form] = Form.useForm<{ name: string }>();

  const myGroup = groups.find(
    (group) =>
      group.courseId === courseId &&
      group.memberIds.includes(currentUser?.id ?? ""),
  );

  const courseGroups = groups.filter((group) => group.courseId === courseId);

  const getUser = (id: string) => users.find((user) => user.id === id);

  const handleCreate = (values: { name: string }) => {
    const result = createGroup(courseId, values.name);

    if (!result.success) {
      message.error(result.message ?? "Unable to create group.");
      return;
    }

    message.success("Group created successfully!");
    form.resetFields();
    setCreateOpen(false);
  };

  const handleJoin = (groupId: string) => {
    const result = joinGroup(groupId);

    if (!result.success) {
      message.error(result.message ?? "Unable to join group.");
      return;
    }

    message.success("You joined the group successfully!");
  };

  if (!currentUser) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Title level={2} className="!mb-1">
            Study Groups
          </Title>
          <Text type="secondary">
            Create a group or join classmates for group assignments.
          </Text>
        </div>

        <Button
          type="primary"
          icon={<Plus size={16} />}
          disabled={!courseId || Boolean(myGroup)}
          onClick={() => setCreateOpen(true)}
        >
          Create Group
        </Button>
      </div>

      <Select
        className="w-full sm:!w-80"
        size="large"
        value={courseId || undefined}
        placeholder="Select a course"
        onChange={setCourseId}
        options={enrolledCourses.map((course) => ({
          label: `${course.title} (${course.code})`,
          value: course.id,
        }))}
      />

      {!courseId ? (
        <Card className="dashboard-card">
          <Empty description="You are not enrolled in any courses." />
        </Card>
      ) : myGroup ? (
        <Card className="dashboard-card">
          <div className="flex flex-wrap justify-between items-start gap-3">
            <div>
              <Tag color="success">Member</Tag>
              <Title level={4} className="!mt-3 !mb-1">
                {myGroup.name}
              </Title>
              <Text type="secondary">
                {
                  enrolledCourses.find((course) => course.id === courseId)
                    ?.title
                }
              </Text>
            </div>

            <Tag color="purple">{myGroup.memberIds.length} Members</Tag>
          </div>

          <div className="mt-6">
            <Text strong className="block mb-3">
              Group Members
            </Text>

            <List
              dataSource={myGroup.memberIds}
              renderItem={(memberId) => {
                const member = getUser(memberId);
                const isLeader = memberId === myGroup.leaderId;

                return (
                  <List.Item>
                    <List.Item.Meta
                      avatar={
                        <Avatar className="dashboard-avatar">
                          {member?.name?.charAt(0).toUpperCase() ?? "U"}
                        </Avatar>
                      }
                      title={
                        <div className="flex flex-wrap items-center gap-2">
                          <Text strong>{member?.name ?? "Unknown member"}</Text>
                          {isLeader && (
                            <Tag color="gold" icon={<Crown size={11} />}>
                              Leader
                            </Tag>
                          )}
                          {memberId === currentUser.id && (
                            <Tag color="blue">You</Tag>
                          )}
                        </div>
                      }
                      description={member?.email}
                    />
                  </List.Item>
                );
              }}
            />
          </div>
        </Card>
      ) : (
        <div className="space-y-5">
          <Card className="dashboard-card">
            <div className="flex flex-col sm:flex-row items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#F1EDFA] text-[#8965D5] flex items-center justify-center shrink-0">
                <Users size={23} />
              </div>

              <div className="flex-1">
                <Title level={5} className="!mb-1">
                  You are not part of any group.
                </Title>
                <Text type="secondary">
                  Create or join one to submit group assignments.
                </Text>

                <div className="flex flex-wrap gap-2 mt-4">
                  <Button
                    type="primary"
                    icon={<Plus size={15} />}
                    onClick={() => setCreateOpen(true)}
                  >
                    Create Group
                  </Button>
                </div>
              </div>
            </div>
          </Card>

          <div>
            <Title level={4}>Available Groups</Title>
            <Text type="secondary">Join an existing group in this course.</Text>
          </div>

          {courseGroups.length === 0 ? (
            <Card className="dashboard-card">
              <Empty description="No groups created for this course yet." />
            </Card>
          ) : (
            <List
              grid={{ gutter: 16, xs: 1, sm: 2, lg: 3 }}
              dataSource={courseGroups}
              renderItem={(group) => {
                const leader = getUser(group.leaderId);

                return (
                  <List.Item>
                    <Card className="dashboard-card h-full">
                      <div className="flex justify-between items-start gap-2">
                        <div className="w-10 h-10 rounded-lg bg-[#F1EDFA] text-[#8965D5] flex items-center justify-center">
                          <Users size={19} />
                        </div>
                        <Tag>{group.memberIds.length} Members</Tag>
                      </div>

                      <Title level={5} className="!mt-4 !mb-1">
                        {group.name}
                      </Title>

                      <Text type="secondary" className="text-xs">
                        Leader: {leader?.name ?? "Unknown"}
                      </Text>

                      <div className="mt-4">
                        <Button
                          block
                          icon={<UserPlus size={15} />}
                          onClick={() => handleJoin(group.id)}
                        >
                          Join Group
                        </Button>
                      </div>
                    </Card>
                  </List.Item>
                );
              }}
            />
          )}
        </div>
      )}

      <Modal
        title="Create Study Group"
        open={createOpen}
        onCancel={() => {
          setCreateOpen(false);
          form.resetFields();
        }}
        footer={null}
        destroyOnHidden
      >
        <Text type="secondary" className="block mb-4">
          You will automatically become the group leader.
        </Text>

        <Form form={form} layout="vertical" onFinish={handleCreate}>
          <Form.Item
            label="Group Name"
            name="name"
            rules={[
              { required: true, message: "Please enter a group name." },
              { max: 40, message: "Group name cannot exceed 40 characters." },
            ]}
          >
            <Input
              size="large"
              maxLength={40}
              placeholder="e.g. Java Project Team"
            />
          </Form.Item>

          <div className="flex justify-end gap-2">
            <Button onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit">
              Create Group
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}
