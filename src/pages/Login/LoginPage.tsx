import {
  Button,
  Card,
  Form,
  Input,
  Typography,
  message,
} from "antd";
import { LogIn } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../../hooks/useApp";

const { Title, Text } = Typography;

interface LoginFormValues {
  email: string;
}

export default function LoginPage() {
  const { users, login } = useApp();
  const navigate = useNavigate();

  const handleLogin = ({ email }: LoginFormValues) => {
    const user = users.find(
      (item) =>
        item.email.trim().toLowerCase() === email.trim().toLowerCase()
    );

    if (!user) {
      message.error("No account found with this email address");
      return;
    }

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

        <Form<LoginFormValues>
          className="mt-5"
          layout="vertical"
          onFinish={handleLogin}
        >
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: "Please enter your email address" },
              { type: "email", message: "Please enter a valid email address" },
            ]}
          >
            <Input
              type="email"
              size="large"
              placeholder="Enter your email"
              autoComplete="email"
            />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            size="large"
            icon={<LogIn size={19} />}
            block
          >
            Login
          </Button>
        </Form>
      </Card>
    </div>
  );
}
