import { Avatar, Layout, Menu } from "antd";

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
  onNavigate?: () => void;
}

export default function Sidebar({
  collapsed,
  onNavigate,
}: Props) {
  const { currentUser, logout } = useApp();

  const navigate = useNavigate();
  const location = useLocation();

  const isAdmin = currentUser?.role === "ADMIN";

  const dashboardPath = isAdmin ? "/admin" : "/student";
  const assignmentPath = isAdmin
    ? "/admin/assignments"
    : "/student/assignments";

  const selectedKey = location.pathname.startsWith(assignmentPath)
  ? assignmentPath
  : location.pathname.startsWith("/student/groups")
    ? "/student/groups"
    : isAdmin && location.pathname.startsWith("/admin/students")
      ? "/admin/students"
      : dashboardPath;

  const items = [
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
  ...(!isAdmin
    ? [
        {
          key: "/student/groups",
          icon: <Users size={18} />,
          label: "Study Groups",
        },
      ]
    : []),
  {
    key: "/schedule",
    icon: <CalendarDays size={18} />,
    label: "Schedule",
    disabled: true,
  },
  ...(isAdmin
    ? [
        {
          key: "/admin/students",
          icon: <Users size={18} />,
          label: "Students",
        },
      ]
    : []),
];

  return (
    <Sider
      width={250}
      collapsedWidth={76}
      collapsed={collapsed}
      theme="light"
      className="dashboard-sidebar"
      style={{
        height: "100vh",
        position: "sticky",
        top: 0,
        left: 0,
        overflow: "auto",
      }}
    >
      <div className="sidebar-brand-container">
        <div className="sidebar-brand-icon">
          <BookOpen size={21} />
        </div>

        {!collapsed && (
          <div className="sidebar-brand-text">
            <span>Joineazy</span>
            <small>Learning platform</small>
          </div>
        )}
      </div>

      <div className="sidebar-section-label">
        {!collapsed && "MENU"}
      </div>

      <Menu
        className="sidebar-menu"
        theme="light"
        mode="inline"
        inlineCollapsed={collapsed}
        selectedKeys={[selectedKey]}
        items={items}
        onClick={({ key }) => {
          if (key.startsWith("/")) {
            navigate(key);
            onNavigate?.();
          }
        }}
      />

      <div className="sidebar-bottom">
        {!collapsed && (
          <div className="sidebar-user-card">
            <Avatar className="dashboard-avatar">
              {currentUser?.name?.charAt(0)?.toUpperCase() ?? "U"}
            </Avatar>

            <div className="min-w-0">
              <div className="sidebar-user-name">
                {currentUser?.name}
              </div>
              <div className="sidebar-user-role">
                {isAdmin ? "Professor" : "Student"}
              </div>
            </div>
          </div>
        )}

        <Menu
          theme="light"
          mode="inline"
          className="sidebar-menu sidebar-logout-menu"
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