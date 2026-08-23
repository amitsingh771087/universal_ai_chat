import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { formatCurrency } from "../../utils/format.js";

const COLORS = ["#4f8cff", "#34d399", "#f5b84e", "#f0685c", "#a78bfa", "#22d3ee"];

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-surface px-3 py-2 text-xs shadow-lg">
      <div className="mb-1 font-medium text-text">{label}</div>
      {payload.map((p, i) => (
        <div key={i} className="mono text-text-muted">
          {p.name}: <span className="text-text">{formatCurrency(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

export default function ChartRenderer({ responseType, title, data = [] }) {
  if (!data.length) {
    return (
      <div className="rounded-xl border border-border-soft bg-surface-2 px-4 py-6 text-center text-sm text-text-muted">
        No data available for this chart.
      </div>
    );
  }

  return (
    <div className="w-full rounded-xl border border-border-soft bg-surface-2 p-4">
      {title && <div className="mb-3 text-sm font-medium text-text-muted">{title}</div>}
      <ResponsiveContainer width="100%" height={260}>
        {responseType === "bar_chart" ? (
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#263254" vertical={false} />
            <XAxis dataKey="label" stroke="#8d96b3" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#8d96b3" fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(79,140,255,0.08)" }} />
            <Bar dataKey="value" fill="#4f8cff" radius={[6, 6, 0, 0]} />
          </BarChart>
        ) : responseType === "line_chart" ? (
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#263254" vertical={false} />
            <XAxis dataKey="label" stroke="#8d96b3" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#8d96b3" fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip content={<ChartTooltip />} />
            <Line type="monotone" dataKey="value" stroke="#4f8cff" strokeWidth={2.5} dot={{ r: 3 }} />
          </LineChart>
        ) : (
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="label" innerRadius={55} outerRadius={90} paddingAngle={2}>
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Legend wrapperStyle={{ fontSize: 12, color: "#8d96b3" }} />
            <Tooltip content={<ChartTooltip />} />
          </PieChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
