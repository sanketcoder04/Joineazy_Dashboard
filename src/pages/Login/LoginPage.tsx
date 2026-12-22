import { useState } from "react";
import { Alert, Button, Card, Form, Input, Typography } from "antd";
import { LockKeyhole, Mail, GraduationCap } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useApp } from "../../hooks/useApp";

const { Title, Text } = Typography;

interface LoginFormValues {
  email: string;
  password: string;
}

const LoginPage = () => {
  const [form] = Form.useForm<LoginFormValues>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useApp();
  const navigate = useNavigate();

  const handleLogin = (values: LoginFormValues) => {
    setError("");
    setLoading(true);

    const result = login(values.email, values.password);

    if (!result.success) {
      setError(result.message || "Invalid email or password.");
      setLoading(false);
      return;
    }

    // The current user is updated by the AppProvider.
    // Redirect according to the user's role.
    const storedUser = JSON.parse(
      localStorage.getItem("joineazy_current_user") || "null",
    );

    if (storedUser?.role === "ADMIN") {
      navigate("/admin", { replace: true });
    } else {
      navigate("/student", { replace: true });
    }

    setLoading(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F1EDFA] px-4 py-10">
      <div className="w-full max-w-[440px]">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#8965D5] text-white shadow-md">
            <GraduationCap size={30} strokeWidth={2} />
          </div>

          <Title level={2} className="!mb-1 !text-[#292638]">
            Welcome Back
          </Title>
        </div>

        <Card
          className="rounded-2xl border border-[#EEEAF4] shadow-[0_8px_30px_rgba(137,101,213,0.09)]"
          styles={{ body: { padding: 32 } }}
        >
          {error && (
            <Alert
              message={error}
              type="error"
              showIcon
              closable
              onClose={() => setError("")}
              className="mb-5 rounded-lg"
            />
          )}

          <Form
            form={form}
            layout="vertical"
            onFinish={handleLogin}
            requiredMark={false}
            autoComplete="on"
          >
            <Form.Item
              label={
                <span className="font-medium text-[#292638]">
                  Email address
                </span>
              }
              name="email"
              rules={[
                {
                  required: true,
                  message: "Please enter your email address.",
                },
                {
                  type: "email",
                  message: "Please enter a valid email address.",
                },
              ]}
            >
              <Input
                prefix={<Mail size={17} className="mr-1 text-[#89869A]" />}
                placeholder="Enter your email"
                size="large"
                className="rounded-lg"
              />
            </Form.Item>

            <Form.Item
              label={
                <span className="font-medium text-[#292638]">Password</span>
              }
              name="password"
              rules={[
                {
                  required: true,
                  message: "Please enter your password.",
                },
              ]}
            >
              <Input.Password
                prefix={
                  <LockKeyhole size={17} className="mr-1 text-[#89869A]" />
                }
                placeholder="Enter your password"
                size="large"
                className="rounded-lg"
              />
            </Form.Item>

            <Button
              type="primary"
              htmlType="submit"
              block
              size="large"
              loading={loading}
              className="mt-2 font-semibold"
            >
              Sign In
            </Button>
          </Form>

          <div className="mt-6 text-center">
            <Text className="text-sm text-[#89869A]">
              Don't have an account?{" "}
            </Text>

            <Link
              to="/register"
              className="text-sm font-semibold text-[#8965D5] hover:text-[#7450C0]"
            >
              Create an account
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default LoginPage;
