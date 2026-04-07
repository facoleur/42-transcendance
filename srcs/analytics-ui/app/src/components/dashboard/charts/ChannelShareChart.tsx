import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";

import type { ChannelShareResponse } from "../../../api/analytics";
import {
  CHANNEL_SHARE_COLORS,
  PIE_TOOLTIP_ITEM_STYLE,
  PIE_TOOLTIP_LABEL_STYLE,
  PIE_TOOLTIP_STYLE,
} from "../../../lib/dashboard/dashboard.constants";
import ChartCard from "../../ChartCard";

type ChannelShareChartProps = {
  items: ChannelShareResponse["items"];
};

export default function ChannelShareChart({ items }: ChannelShareChartProps) {
  return (
    <ChartCard title="Channel share">
      <div className="dashboard__chart">
        <ResponsiveContainer>
          <PieChart>
            <Tooltip
              contentStyle={PIE_TOOLTIP_STYLE}
              itemStyle={PIE_TOOLTIP_ITEM_STYLE}
              labelStyle={PIE_TOOLTIP_LABEL_STYLE}
            />
            <Legend />
            <Pie
              data={items}
              dataKey="value"
              nameKey="channelName"
              outerRadius={90}
              innerRadius={55}
              paddingAngle={2}
            >
              {items.map((_, index) => (
                <Cell
                  key={index}
                  fill={CHANNEL_SHARE_COLORS[index % CHANNEL_SHARE_COLORS.length]}
                />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="dashboard__chart-note">
        Share of messages by channel for the selected period.
      </div>
    </ChartCard>
  );
}
