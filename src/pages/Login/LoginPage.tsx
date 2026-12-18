import { useState } from "react";
import {
  Button,
  Card,
  Select,
  Typography,
  message,
} from "antd";
import { useNavigate } from "react-router-dom";
import { useApp } from "../../hooks/useApp";

const { Title, Text } = Typography;

export default function LoginPage() {
  const { users, login } = useApp();
  const navigate = useNavigate();
  const [selectedUser, setSelectedUser] = useState<string>();

  const handleLogin = () => {
    if (!selectedUser) {
      message.warning("Please select an account");
      return;
    }

    const user = users.find(
      (item) => item.id === selectedUser
    );

    if (!user) return;

    login(user.id);

    message.success(`Welcome, ${user.name}`);

    navigate(user.role === "ADMIN" ? "/admin/dashboard" : "/student/dashboard");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card
        className="w-full max-w-md shadow-lg"
        styles={{ body: { padding: 32 } }}
      >
        <div className="text-center mb-8">
          <Title level={2}>Joineazy</Title>

          <Text type="secondary">
            Assignment & Review Dashboard
          </Text>
        </div>

        <Title level={4}>Welcome back!</Title>

        <Text type="secondary">
          Select an account to continue.
        </Text>

        <Select
          className="w-full mt-5 mb-5"
          size="large"
          placeholder="Select your account"
          value={selectedUser}
          onChange={setSelectedUser}
          options={users.map((user) => ({
            value: user.id,
            label: `${user.name} (${user.role})`,
          }))}
        />

        <Button
          type="primary"
          size="large"
          block
          onClick={handleLogin}
        >
          Continue
        </Button>

        <Text
          type="secondary"
          className="block text-center mt-5"
        >
          Demo login – no password required.
        </Text>
      </Card>
    </div>
  );
}
