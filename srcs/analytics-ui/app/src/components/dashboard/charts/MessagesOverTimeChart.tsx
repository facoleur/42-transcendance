import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

import type { TimeseriesResponse } from "../../../api/analytics";
import { shortDayLabel } from "../../../lib/dashboard/dashboard.format";
import { CHART_TOOLTIP_STYLE, CHART_TOOLTIP_LABEL_STYLE } from "../../../lib/dashboard/dashboard.constants";
import ChartCard from "../../ChartCard";

type MessagesOverTimeChartProps = {
  points: TimeseriesResponse["points"];
};

export default function MessagesOverTimeChart({
  points,
}: MessagesOverTimeChartProps) {
  const data = points.map((point) => ({
    ...point,
    day: shortDayLabel(point.ts),
  }));

  return (
    <ChartCard title="Messages over time">
      <div className="dashboard__chart">
        <ResponsiveContainer>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
            <XAxis dataKey="day" stroke="rgba(255,255,255,0.5)" />
            <YAxis stroke="rgba(255,255,255,0.5)" />
            <Tooltip
              contentStyle={CHART_TOOLTIP_STYLE}
              labelStyle={CHART_TOOLTIP_LABEL_STYLE}
            />
            <Line
              type="monotone"
              dataKey="messages"
              stroke="var(--accent)"
              strokeWidth={2.5}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
