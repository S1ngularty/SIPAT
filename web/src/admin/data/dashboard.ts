/**
 * Placeholder dashboard data.
 *
 * The API does not expose city-wide analytics yet. Everything in this file is
 * sample data shaped like the eventual `/analytics` response so the UI can be
 * wired up without changing the components.
 */

export type Severity = 'low' | 'moderate' | 'high' | 'critical'

export type Hotspot = {
  id: string
  name: string
  lat: number
  lng: number
  reports: number
  problem: string
  severity: Severity
}

export type DashboardStat = {
  id: string
  label: string
  value: string
  delta: string
  trend: 'up' | 'down' | 'flat'
  note: string
}

export type RecentReport = {
  id: string
  farmer: string
  barangay: string
  problem: string
  severity: Severity
  reportedAt: string
}

export const dashboardStats: DashboardStat[] = [
  {
    id: 'reports',
    label: 'Reports this week',
    value: '132',
    delta: '+12.4%',
    trend: 'up',
    note: 'vs. previous week',
  },
  {
    id: 'hotspots',
    label: 'Active hotspots',
    value: '8',
    delta: '+2',
    trend: 'up',
    note: 'new since Monday',
  },
  {
    id: 'barangays',
    label: 'Barangays affected',
    value: '21',
    delta: 'of 24',
    trend: 'flat',
    note: 'city-wide coverage',
  },
  {
    id: 'summaries',
    label: 'AI summaries generated',
    value: '64',
    delta: '+9',
    trend: 'up',
    note: 'last 7 days',
  },
]

export const hotspots: Hotspot[] = [
  {
    id: 'poblacion',
    name: 'Poblacion',
    lat: 15.4869,
    lng: 120.9675,
    reports: 34,
    problem: 'Rice blast',
    severity: 'critical',
  },
  {
    id: 'bitas',
    name: 'Bitas',
    lat: 15.4776,
    lng: 120.9555,
    reports: 26,
    problem: 'Brown planthopper',
    severity: 'critical',
  },
  {
    id: 'sumacab-este',
    name: 'Sumacab Este',
    lat: 15.4795,
    lng: 120.9878,
    reports: 19,
    problem: 'Bacterial leaf blight',
    severity: 'high',
  },
  {
    id: 'mabini',
    name: 'Mabini',
    lat: 15.5027,
    lng: 120.9739,
    reports: 15,
    problem: 'Rice tungro',
    severity: 'high',
  },
  {
    id: 'san-josef',
    name: 'San Josef',
    lat: 15.4993,
    lng: 120.9552,
    reports: 11,
    problem: 'Stem borer',
    severity: 'moderate',
  },
  {
    id: 'aduas',
    name: 'Aduas',
    lat: 15.4653,
    lng: 120.9618,
    reports: 8,
    problem: 'Leaf folder',
    severity: 'moderate',
  },
  {
    id: 'balite',
    name: 'Balite',
    lat: 15.4599,
    lng: 120.9841,
    reports: 6,
    problem: 'Rice blast',
    severity: 'low',
  },
  {
    id: 'caalibangbangan',
    name: 'Caalibangbangan',
    lat: 15.5079,
    lng: 120.9849,
    reports: 4,
    problem: 'Armyworm',
    severity: 'low',
  },
]

export const severityLabels: Record<Severity, string> = {
  low: 'Low',
  moderate: 'Moderate',
  high: 'High',
  critical: 'Critical',
}

export const severityRanges: Record<Severity, string> = {
  low: '0–4 reports',
  moderate: '5–9 reports',
  high: '10–19 reports',
  critical: '20+ reports',
}

export const heatColors: Record<Severity, string> = {
  low: '#dbe7cf',
  moderate: '#ecd07a',
  high: '#de8b4a',
  critical: '#b42318',
}

export const reportsTrend = [
  { week: 'Oct 12', reports: 54, resolved: 41 },
  { week: 'Oct 19', reports: 61, resolved: 48 },
  { week: 'Oct 26', reports: 58, resolved: 50 },
  { week: 'Nov 02', reports: 72, resolved: 55 },
  { week: 'Nov 09', reports: 84, resolved: 62 },
  { week: 'Nov 16', reports: 79, resolved: 68 },
  { week: 'Nov 23', reports: 98, resolved: 74 },
  { week: 'Nov 30', reports: 117, resolved: 83 },
  { week: 'Dec 07', reports: 132, resolved: 96 },
]

export const topProblems = [
  { name: 'Rice blast', cases: 38 },
  { name: 'Brown planthopper', cases: 31 },
  { name: 'Bacterial leaf blight', cases: 24 },
  { name: 'Rice tungro', cases: 18 },
  { name: 'Stem borer', cases: 12 },
]

export const cropDistribution = [
  { name: 'Rice', value: 54, color: '#075c32' },
  { name: 'Corn', value: 23, color: '#8daa79' },
  { name: 'Vegetables', value: 15, color: '#d9a441' },
  { name: 'Other crops', value: 8, color: '#c9cdbf' },
]

export const recentReports: RecentReport[] = [
  {
    id: 'RPT-1042',
    farmer: 'M. Santos',
    barangay: 'Poblacion',
    problem: 'Rice blast',
    severity: 'critical',
    reportedAt: '12 min ago',
  },
  {
    id: 'RPT-1041',
    farmer: 'J. Dela Cruz',
    barangay: 'Bitas',
    problem: 'Brown planthopper',
    severity: 'critical',
    reportedAt: '38 min ago',
  },
  {
    id: 'RPT-1040',
    farmer: 'A. Reyes',
    barangay: 'Sumacab Este',
    problem: 'Bacterial leaf blight',
    severity: 'high',
    reportedAt: '1 hr ago',
  },
  {
    id: 'RPT-1039',
    farmer: 'L. Garcia',
    barangay: 'Mabini',
    problem: 'Rice tungro',
    severity: 'high',
    reportedAt: '2 hrs ago',
  },
  {
    id: 'RPT-1038',
    farmer: 'R. Mendoza',
    barangay: 'San Josef',
    problem: 'Stem borer',
    severity: 'moderate',
    reportedAt: '3 hrs ago',
  },
]

export const aiSummary = {
  generatedAt: '5 minutes ago',
  period: 'the last 7 days',
  reportCount: 132,
  headline: 'Rice blast pressure is climbing in the northeast.',
  paragraphs: [
    'Reports rose 12.4% week over week, led by Poblacion and Bitas. Rice blast accounts for 29% of new cases, and the recent humid spell is likely accelerating spread in low-lying fields.',
    'Brown planthopper activity is also above the seasonal baseline in Bitas. Two barangays have crossed the critical threshold and should be prioritized for field validation.',
  ],
  insights: [
    {
      severity: 'critical' as Severity,
      text: 'Poblacion — rice blast cluster, 34 reports',
    },
    {
      severity: 'high' as Severity,
      text: 'Bitas — brown planthopper above threshold',
    },
    {
      severity: 'moderate' as Severity,
      text: 'Sumacab Este — leaf blight spreading westward',
    },
  ],
  recommendation:
    'Schedule validation visits to Poblacion and Bitas within 48 hours and issue a localized advisory for blast management.',
}
