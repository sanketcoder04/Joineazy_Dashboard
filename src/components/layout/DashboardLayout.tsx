
import { useState } from "react";
import { Layout, Drawer, Grid, Button } from "antd";
import { Outlet } from "react-router-dom";
import { Menu } from "lucide-react";

import Sidebar from "./Sidebar";

const { Content } = Layout;

export default function DashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const screens = Grid.useBreakpoint();
  const isMobile = !screens.md;

  return (
    <Layout className="dashboard-shell">
      {isMobile ? (
        <>
          <Drawer
            placement="left"
            open={mobileOpen}
            onClose={() => setMobileOpen(false)}
            size={250}
            styles={{
              body: {
                padding: 0,
                background: "#8866D1",
              },
            }}
          >
            <Sidebar collapsed={false} />
          </Drawer>

          <Layout>
            <div className="px-4 pt-3 flex items-center">
              <Button
                type="text"
                icon={<Menu size={20} />}
                onClick={() => setMobileOpen(true)}
              />
            </div>

            <Content className="dashboard-content">
              <Outlet />
            </Content>
          </Layout>
        </>
      ) : (
        <Layout hasSider className="!bg-transparent">
          <Sidebar collapsed={false} />

          <Layout className="!bg-transparent !min-w-0">

            <Content className="dashboard-content !pt-2">
              <Outlet />
            </Content>
          </Layout>
        </Layout>
      )}
    </Layout>
  );
}
