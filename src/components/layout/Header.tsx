
import {
  Avatar,
  Button,
  Layout,
  Typography,
} from "antd";

import {
  Menu as MenuIcon
} from "lucide-react";

import { useApp } from "../../hooks/useApp";

const { Header: AntHeader } = Layout;
const { Text } = Typography;

interface Props {
  onToggle: () => void;
}

export default function Header({ onToggle }: Props) {
  const { currentUser } = useApp();

  return (
    <AntHeader className="!bg-transparent !px-0 h-[76px] flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Button
          type="text"
          icon={<MenuIcon size={20} />}
          onClick={onToggle}
          className="!text-[#655B78]"
        />
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Avatar
            size={39}
            style={{
              backgroundColor: "#8965D5",
              color: "#FFFFFF",
            }}
          >
            {currentUser?.name.charAt(0)}
          </Avatar>

          <div className="hidden sm:block leading-5">
            <Text strong className="block">
              {currentUser?.name}
            </Text>

            <Text type="secondary" className="text-xs">
              {currentUser?.role}
            </Text>
          </div>
        </div>
      </div>
    </AntHeader>
  );
}
