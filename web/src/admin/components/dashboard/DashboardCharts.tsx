import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  cropDistribution,
  reportsTrend,
  topProblems,
} from '../../data/dashboard'

const chartText = '#737373'
const chartGrid = 'rgba(17, 17, 17, 0.08)'
const tooltipStyle = {
  border: '1px solid rgba(17, 17, 17, 0.1)',
  borderRadius: '0.75rem',
  boxShadow: '0 8px 24px -16px rgba(17, 17, 17, 0.35)',
  fontSize: '0.8125rem',
}

export function ReportsTrendChart() {
  return (
    <section className="admin-card dashboard-chart">
      <header className="admin-card__header">
        <div>
          <h2>Reports over time</h2>
          <p>Submitted vs. resolved, 9 weeks</p>
        </div>
        <div className="dashboard-chart__legend">
          <span>
            <i style={{ background: '#075c32' }} /> Reports
          </span>
          <span>
            <i style={{ background: '#8daa79' }} /> Resolved
          </span>
        </div>
      </header>
      <div className="admin-card__body">
        <div
          className="dashboard-chart__box"
          role="img"
          aria-label="Area chart showing reports rising from 54 to 132 over nine weeks while resolved cases trail behind."
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={reportsTrend}
              margin={{ top: 8, right: 8, bottom: 0, left: -18 }}
            >
              <defs>
                <linearGradient id="reportsFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#075c32" stopOpacity={0.22} />
                  <stop offset="100%" stopColor="#075c32" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="resolvedFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8daa79" stopOpacity={0.18} />
                  <stop offset="100%" stopColor="#8daa79" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={chartGrid} vertical={false} />
              <XAxis
                dataKey="week"
                axisLine={false}
                tickLine={false}
                tick={{ fill: chartText, fontSize: 11 }}
                interval="preserveStartEnd"
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: chartText, fontSize: 11 }}
                width={48}
              />
              <Tooltip contentStyle={tooltipStyle} />
              <Area
                type="monotone"
                dataKey="reports"
                name="Reports"
                stroke="#075c32"
                strokeWidth={2}
                fill="url(#reportsFill)"
                isAnimationActive={false}
              />
              <Area
                type="monotone"
                dataKey="resolved"
                name="Resolved"
                stroke="#8daa79"
                strokeWidth={2}
                fill="url(#resolvedFill)"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  )
}

export function TopProblemsChart() {
  return (
    <section className="admin-card dashboard-chart">
      <header className="admin-card__header">
        <div>
          <h2>Top problems</h2>
          <p>Most reported pests and diseases</p>
        </div>
      </header>
      <div className="admin-card__body">
        <div
          className="dashboard-chart__box"
          role="img"
          aria-label="Bar chart of top problems led by rice blast at 38 cases, followed by brown planthopper at 31."
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={topProblems}
              layout="vertical"
              margin={{ top: 4, right: 16, bottom: 0, left: 0 }}
            >
              <CartesianGrid horizontal={false} stroke={chartGrid} />
              <XAxis
                type="number"
                axisLine={false}
                tickLine={false}
                tick={{ fill: chartText, fontSize: 11 }}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={132}
                axisLine={false}
                tickLine={false}
                tick={{ fill: chartText, fontSize: 11 }}
              />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(141, 170, 121, 0.1)' }} />
              <Bar
                dataKey="cases"
                name="Cases"
                fill="#075c32"
                radius={[0, 4, 4, 0]}
                barSize={14}
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  )
}

export function CropMixChart() {
  return (
    <section className="admin-card dashboard-chart">
      <header className="admin-card__header">
        <div>
          <h2>Crop mix</h2>
          <p>Reports by crop group</p>
        </div>
      </header>
      <div className="admin-card__body">
        <div className="dashboard-chart__crop">
          <div
            className="dashboard-chart__donut"
            role="img"
            aria-label="Donut chart: rice 54 percent, corn 23 percent, vegetables 15 percent, other crops 8 percent."
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={cropDistribution}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={48}
                  outerRadius={72}
                  paddingAngle={2}
                  stroke="none"
                  isAnimationActive={false}
                >
                  {cropDistribution.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value) => [`${value}%`, 'Share']}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="dashboard-chart__donut-center" aria-hidden="true">
              <strong>1,248</strong>
              <span>reports</span>
            </div>
          </div>

          <ul className="dashboard-chart__crop-legend">
            {cropDistribution.map((crop) => (
              <li key={crop.name}>
                <span
                  className="dashboard-chart__crop-dot"
                  style={{ background: crop.color }}
                  aria-hidden="true"
                />
                <span>{crop.name}</span>
                <strong>{crop.value}%</strong>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
