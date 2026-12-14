export type VideoStatus =
  | 'pending_upload'
  | 'uploaded'
  | 'processing'
  | 'completed'
  | 'failed'
  | 'cancelled'

export type VideoLocation = {
  latitude: number
  longitude: number
}

export type AdminDashboardRange = '24h' | '3d' | '7d' | '30d' | 'all'

export type AdminFindingOccurrence = {
  label: string
  count: number
  percentage: number
}

export type AdminDashboardStats = {
  totalVideos: number
  completedVideos: number
  queuedVideos: number
  processingVideos: number
  failedVideos: number
  totalFarmers: number
  totalDiagnoses: number
  totalFindings: number
  locatedVideos: number
  unlocatedVideos: number
  locationCoveragePct: number
  completedPct: number
}

export type AdminMapPoint = {
  videoId: string
  farmerName: string
  latitude: number
  longitude: number
  status: VideoStatus
  createdAt: string
  findingsCount: number
  topCondition: string | null
}

export type AdminRecentVideo = {
  videoId: string
  farmerName: string
  originalFileName: string
  status: VideoStatus
  createdAt: string
  findingsCount: number
  topCondition: string | null
  hasLocation: boolean
}

export type AdminDashboard = {
  stats: AdminDashboardStats
  topConditions: AdminFindingOccurrence[]
  topCrops: AdminFindingOccurrence[]
  mapPoints: AdminMapPoint[]
  recentVideos: AdminRecentVideo[]
}

export type AdminVideoDiagnosisSummary = {
  id: string
  diagnosisName?: string
  findingsCount: number
  topCondition: string | null
  summary: string | null
}

export type AdminVideoListItem = {
  videoId: string
  userId: string
  farmer: {
    name: string
    email?: string
  }
  originalFileName: string
  status: VideoStatus
  location: VideoLocation | null
  thumbnailUrl: string | null
  createdAt: string
  processedAt: string | null
  diagnosis: AdminVideoDiagnosisSummary | null
}

export type AdminVideoListResult = {
  data: AdminVideoListItem[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export type GroqRecommendation = {
  text: string
  actionRef?: string
}

export type GroqTerm = {
  id: string
  term: string
  definition: string
}

export type GroqAnalysis = {
  summary: string
  recommendations: GroqRecommendation[]
  terms?: GroqTerm[]
  actions?: unknown[]
}

export type AdminDiagnosisResult = {
  trackId: number
  crop: string
  condition: string
  confidence: number
  duration: number
  observations: number
  evidenceKey: string
  evidenceUrl: string | null
}

export type AdminVideoDetail = {
  video: {
    videoId: string
    userId: string
    originalFileName: string
    contentType: string
    fileSize: number
    status: VideoStatus
    location: VideoLocation | null
    createdAt: string
    updatedAt: string
    processedAt: string | null
    videoUrl: string
    thumbnailUrl: string | null
  }
  farmer: {
    name: string
    email?: string
    isActive: boolean
    createdAt?: string
  } | null
  diagnosis: {
    id: string
    diagnosisName?: string
    isSaved: boolean
    results: AdminDiagnosisResult[]
    analysis: GroqAnalysis | null
    createdAt: string
    updatedAt: string
  } | null
}

export type AdminFarmerListItem = {
  id: string
  clerkId: string
  name: string
  email?: string
  isActive: boolean
  createdAt: string
  lastLoginAt: string | null
  videoCount: number
  completedCount: number
  lastVideoAt: string | null
}

export type AdminFarmerListResult = {
  data: AdminFarmerListItem[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export type EvidenceMutationResult = {
  diagnosisId: string
  videoId: string
  action: 'removed' | 'corrected'
  analysis: GroqAnalysis | null
  archivedEvidenceKey: string
  archivedEvidenceCopied: boolean
}

export type AnnouncementStatus = 'draft' | 'scheduled' | 'published'

export type AdminAnnouncement = {
  id: string
  title: string
  body: string
  status: AnnouncementStatus
  scheduledAt: string | null
  publishedAt: string | null
  createdBy: string
  createdByName?: string
  createdAt: string
  updatedAt: string
}

export type AdminAnnouncementListResult = {
  data: AdminAnnouncement[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export type CreateAnnouncementInput = {
  title: string
  body: string
  scheduledAt?: string | null
}

export type UpdateAnnouncementInput = {
  title?: string
  body?: string
  status?: 'draft' | 'scheduled'
  scheduledAt?: string | null
}

export type PublishAnnouncementResult = {
  announcement: AdminAnnouncement
  recipients: number
}
