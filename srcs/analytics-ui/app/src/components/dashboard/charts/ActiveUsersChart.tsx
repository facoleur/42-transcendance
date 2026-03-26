import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

import type { ActiveUsersTimeseriesResponse } from "../../../api/analytics";
import { shortDayLabel } from "../../../lib/dashboard/dashboard.format";
import { CHART_TOOLTIP_STYLE } from "../../../lib/dashboard/dashboard.constants";
import ChartCard from "../../ChartCard";

type ActiveUsersChartProps = {
  points: ActiveUsersTimeseriesResponse["points"];
};

export default function ActiveUsersChart({ points }: ActiveUsersChartProps) {
  const data = points.map((point) => ({
    ...point,
    day: shortDayLabel(point.ts),
  }));

  return (
    <ChartCard title="Active users per day">
      <div className="dashboard__chart">
        <ResponsiveContainer>
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
            <XAxis dataKey="day" stroke="rgba(255,255,255,0.5)" />
            <YAxis stroke="rgba(255,255,255,0.5)" />
            <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
            <Area
              type="monotone"
              dataKey="activeUsers"
              stroke="var(--accent)"
              fill="var(--accent)"
              fillOpacity={0.2}
              strokeWidth={2.5}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
