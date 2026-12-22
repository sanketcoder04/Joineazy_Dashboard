import { useState } from "react";
import { Avatar, Button, Drawer, Grid, Layout, Typography } from "antd";
import { Menu } from "lucide-react";
import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import { useApp } from "../../hooks/useApp";

const { Header, Content } = Layout;
const { Text } = Typography;

export default function DashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const screens = Grid.useBreakpoint();
  const isMobile = !screens.md;

  const { currentUser } = useApp();

  const header = isMobile ? (
    <Header className="dashboard-header">
      <div className="flex items-center gap-3">
        <Button
          type="text"
          icon={<Menu size={21} />}
          onClick={() => setMobileOpen(true)}
          className="!flex !items-center !justify-center"
        />

        <div>
          <Text strong className="dashboard-header-title">
            Joineazy
          </Text>
          <Text className="dashboard-header-subtitle">Learning workspace</Text>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden sm:block text-right">
          <Text strong className="block dashboard-user-name">
            {currentUser?.name}
          </Text>
          <Text className="dashboard-user-role">
            {currentUser?.role === "ADMIN" ? "Professor" : "Student"}
          </Text>
        </div>

        <Avatar size={40} className="dashboard-avatar">
          {currentUser?.name?.charAt(0)?.toUpperCase() ?? "U"}
        </Avatar>
      </div>
    </Header>
  ) : (
    <div></div>
  );

  if (isMobile) {
    return (
      <Layout className="dashboard-shell">
        <Drawer
          placement="left"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          width={250}
          styles={{
            body: {
              padding: 0,
              background: "#ffffff",
            },
          }}
        >
          <Sidebar collapsed={false} onNavigate={() => setMobileOpen(false)} />
        </Drawer>

        <Layout className="dashboard-main">
          {header}

          <Content className="dashboard-content">
            <Outlet />
          </Content>
        </Layout>
      </Layout>
    );
  }

  return (
    <Layout hasSider className="dashboard-shell">
      <Sidebar collapsed={false} />

      <Layout className="dashboard-main">
        {header}

        <Content className="dashboard-content">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
