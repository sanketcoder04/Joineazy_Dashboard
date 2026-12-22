import { useState } from "react";
import { Alert, Button, Card, Form, Input, Select, Typography } from "antd";
import { GraduationCap, LockKeyhole, Mail, UserRound } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useApp } from "../../hooks/useApp";
import type { UserRole } from "../../types/user.types";

const { Title, Text } = Typography;

interface RegisterFormValues {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: UserRole;
}

const RegisterPage = () => {
  const [form] = Form.useForm<RegisterFormValues>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { register } = useApp();
  const navigate = useNavigate();

  const handleRegister = (values: RegisterFormValues) => {
    setError("");
    setLoading(true);

    const result = register({
      name: values.name.trim(),
      email: values.email.trim().toLowerCase(),
      password: values.password,
      role: values.role,
    });

    if (!result.success) {
      setError(result.message || "Unable to create your account.");
      setLoading(false);
      return;
    }

    navigate("/login", {
      replace: true,
      state: {
        message: "Account created successfully. Please sign in.",
      },
    });

    setLoading(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F1EDFA] px-4 py-10">
      <div className="w-full max-w-[460px]">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#8965D5] text-white shadow-md">
            <GraduationCap size={30} strokeWidth={2} />
          </div>

          <Title level={2} className="!mb-1 !text-[#292638]">
            Create Your Account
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
            onFinish={handleRegister}
            requiredMark={false}
            autoComplete="on"
          >
            <Form.Item
              label={
                <span className="font-medium text-[#292638]">Full name</span>
              }
              name="name"
              rules={[
                {
                  required: true,
                  message: "Please enter your full name.",
                },
                {
                  min: 2,
                  message: "Name must contain at least 2 characters.",
                },
              ]}
            >
              <Input
                prefix={<UserRound size={17} className="mr-1 text-[#89869A]" />}
                placeholder="Enter your full name"
                size="large"
                className="rounded-lg"
              />
            </Form.Item>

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
                <span className="font-medium text-[#292638]">Account role</span>
              }
              name="role"
              rules={[
                {
                  required: true,
                  message: "Please select your account role.",
                },
              ]}
            >
              <Select
                size="large"
                placeholder="Select your role"
                className="w-full"
                options={[
                  {
                    label: "Student",
                    value: "STUDENT",
                  },
                  {
                    label: "Professor",
                    value: "ADMIN",
                  },
                ]}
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
                  message: "Please enter a password.",
                },
                {
                  min: 6,
                  message: "Password must contain at least 6 characters.",
                },
              ]}
              hasFeedback
            >
              <Input.Password
                prefix={
                  <LockKeyhole size={17} className="mr-1 text-[#89869A]" />
                }
                placeholder="Create a password"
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
              Create Account
            </Button>
          </Form>

          <div className="mt-6 text-center">
            <Text className="text-sm text-[#89869A]">
              Already have an account?{" "}
            </Text>

            <Link
              to="/login"
              className="text-sm font-semibold text-[#8965D5] hover:text-[#7450C0]"
            >
              Sign in
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default RegisterPage;
