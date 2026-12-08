import type { ReactNode } from 'react'
import { BrandMark } from '@/shared/components/ui/BrandMark'

type AdminStateScreenProps = {
  tone?: 'error' | 'denied'
  eyebrow: string
  title: string
  description: string
  actions: ReactNode
}

export function AdminStateScreen({
  tone = 'denied',
  eyebrow,
  title,
  description,
  actions,
}: AdminStateScreenProps) {
  return (
    <div className="admin-state">
      <div className="admin-state__card" data-tone={tone}>
        <a className="admin-state__brand" href="/" aria-label="SIPAT home">
          <BrandMark className="admin-state__mark" />
          <span>SIPAT</span>
        </a>
        <p className="admin-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="admin-state__description">{description}</p>
        <div className="admin-state__actions">{actions}</div>
        <p className="admin-state__note">
          Only authorized personnel should access this workspace.
        </p>
      </div>
    </div>
  )
}
