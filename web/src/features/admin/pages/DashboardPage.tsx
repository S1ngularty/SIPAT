import type { IconType } from 'react-icons'
import {
  FiActivity,
  FiArrowDownRight,
  FiArrowUpRight,
  FiCpu,
  FiFileText,
  FiMapPin,
  FiMinus,
} from 'react-icons/fi'
import { PageHeader } from '../components/PageHeader'
import { AiSummaryCard } from '../components/dashboard/AiSummaryCard'
import { PriorityAlerts, RecentReports } from '../components/dashboard/ActivityPanels'
import {
  CropMixChart,
  ReportsTrendChart,
  TopProblemsChart,
} from '../components/dashboard/DashboardCharts'
import { HeatmapCard } from '../components/dashboard/HeatmapCard'
import { dashboardStats, type DashboardStat } from '../data/dashboard'
import './Dashboard.css'

const statIcons: Record<string, IconType> = {
  reports: FiFileText,
  hotspots: FiMapPin,
  barangays: FiActivity,
  summaries: FiCpu,
}

export function DashboardPage() {
  return (
    <div className="admin-page dashboard">
      <PageHeader
        eyebrow="City overview"
        title="Dashboard"
        description="Monitor pest and disease activity across Cabanatuan City, spot emerging hotspots, and act before losses spread."
        actions={
          <span className="admin-badge admin-badge--neutral">
            <span className="admin-badge__dot" />
            Sample data — analytics API pending
          </span>
        }
      />

      <section className="dashboard__stats" aria-label="Key indicators">
        {dashboardStats.map((stat) => (
          <StatCard key={stat.id} stat={stat} />
        ))}
      </section>

      <div className="dashboard__main">
        <div className="dashboard__left">
          <HeatmapCard />
          <AiSummaryCard />
        </div>

        <div className="dashboard__right">
          <PriorityAlerts />
          <RecentReports />
        </div>
      </div>

      <section className="dashboard__charts" aria-label="Activity charts">
        <ReportsTrendChart />
        <TopProblemsChart />
        <CropMixChart />
      </section>
    </div>
  )
}

function StatCard({ stat }: { stat: DashboardStat }) {
  const Icon = statIcons[stat.id] ?? FiActivity
  const TrendIcon =
    stat.trend === 'up'
      ? FiArrowUpRight
      : stat.trend === 'down'
        ? FiArrowDownRight
        : FiMinus

  return (
    <article className="stat-card">
      <div className="stat-card__top">
        <span className="stat-card__label">{stat.label}</span>
        <span className="stat-card__icon" aria-hidden="true">
          <Icon />
        </span>
      </div>
      <strong className="stat-card__value">{stat.value}</strong>
      <div className="stat-card__meta">
        <span className={`stat-card__delta stat-card__delta--${stat.trend}`}>
          <TrendIcon aria-hidden="true" />
          {stat.delta}
        </span>
        <span>{stat.note}</span>
      </div>
    </article>
  )
}
