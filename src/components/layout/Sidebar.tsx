
import {
  Layout,
  Menu
} from "antd";

import {
  LayoutDashboard,
  ClipboardList,
  CalendarDays,
  Users,
  LogOut,
  BookOpen,
} from "lucide-react";

import {
  useLocation,
  useNavigate,
} from "react-router-dom";

import { useApp } from "../../hooks/useApp";

const { Sider } = Layout;

interface Props {
  collapsed: boolean;
}

export default function Sidebar({ collapsed }: Props) {
  const { currentUser, logout } = useApp();

  const navigate = useNavigate();
  const location = useLocation();

  const isAdmin = currentUser?.role === "ADMIN";

  const dashboardPath = isAdmin
    ? "/admin/dashboard"
    : "/student/dashboard";

  const assignmentPath = isAdmin
    ? "/admin/assignments"
    : "/student/assignments";

  const items = [
    {
      key: "main",
      type: "group" as const,
      children: [
        {
          key: dashboardPath,
          icon: <LayoutDashboard size={18} />,
          label: "Dashboard",
        },
        {
          key: assignmentPath,
          icon: <ClipboardList size={18} />,
          label: isAdmin ? "Assignments" : "My Assignments",
        },
        {
          key: "/schedule",
          icon: <CalendarDays size={18} />,
          label: "Schedule",
          disabled: true,
        },
        ...(isAdmin
          ? [
              {
                key: "/students",
                icon: <Users size={18} />,
                label: "Students",
                disabled: true,
              },
            ]
          : []),
      ],
    },
  ];

  return (
    <Sider
      width={235}
      collapsedWidth={76}
      collapsed={collapsed}
      breakpoint="lg"
      theme="dark"
      className="!bg-[#8866D1]"
      style={{
        background: "#8866D1",
        height: "100vh",
        position: "sticky",
        top: 0,
      }}
    >
      <div className="h-[85px] flex items-center justify-center px-4">
        <div className="sidebar-brand flex items-center gap-2">
          <BookOpen size={25} />
          {!collapsed && <span>Joineazy</span>}
        </div>
      </div>

      <div className="px-3">
        <Menu
          className="sidebar-menu"
          theme="dark"
          mode="inline"
          inlineCollapsed={collapsed}
          selectedKeys={[location.pathname]}
          items={items}
          onClick={({ key }) => {
            if (key.startsWith("/")) {
              navigate(key);
            }
          }}
        />
      </div>

      <div className="absolute bottom-4 left-0 right-0 px-3">
        <Menu
          theme="dark"
          mode="inline"
          inlineCollapsed={collapsed}
          className="sidebar-menu"
          items={[
            {
              key: "logout",
              icon: <LogOut size={18} />,
              label: "Log Out",
            },
          ]}
          onClick={() => logout()}
        />
      </div>
    </Sider>
  );
}
