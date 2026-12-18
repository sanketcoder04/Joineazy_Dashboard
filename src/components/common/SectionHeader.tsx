
import { Button, Typography } from "antd";
import { ChevronRight } from "lucide-react";

const { Title, Text } = Typography;

interface Props {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function SectionHeader({
  title,
  subtitle,
  actionLabel,
  onAction,
}: Props) {
  return (
    <div className="flex items-center justify-between gap-3 mb-4">
      <div className="min-w-0">
        <Title level={4} className="!mb-0 !text-[#292638]">
          {title}
        </Title>

        {subtitle && (
          <Text type="secondary" className="text-xs">
            {subtitle}
          </Text>
        )}
      </div>

      {actionLabel && (
        <Button
          type="link"
          size="small"
          onClick={onAction}
          className="!text-[#8965D5] shrink-0"
        >
          {actionLabel}
          <ChevronRight size={15} />
        </Button>
      )}
    </div>
  );
}
