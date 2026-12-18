
import { Card, Statistic } from "antd";
import type { ReactNode } from "react";

interface StatCardProps {
  title: string;
  value: number;
  icon: ReactNode;
  color: string;
  subtitle?: string;
}

export default function StatCard({
  title,
  value,
  icon,
  color,
  subtitle,
}: StatCardProps) {
  return (
    <Card
      className="h-full !rounded-xl dashboard-card"
      styles={{ body: { padding: 18 } }}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <Statistic
            title={
              <span className="text-[#89869A] text-xs sm:text-sm">
                {title}
              </span>
            }
            value={value}
            valueStyle={{
              color: "#292638",
              fontSize: 27,
              fontWeight: 700,
            }}
          />

          {subtitle && (
            <p className="text-xs text-[#9994A8] mt-1 mb-0">
              {subtitle}
            </p>
          )}
        </div>

        <div
          className="w-11 h-11 sm:w-12 sm:h-12 shrink-0 rounded-xl flex items-center justify-center"
          style={{
            backgroundColor: `${color}18`,
            color,
          }}
        >
          {icon}
        </div>
      </div>
    </Card>
  );
}
