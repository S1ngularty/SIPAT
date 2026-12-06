import type { ReactNode } from 'react'
import { BrandMark } from '../../components/ui/BrandMark'
import './auth.css'

type AuthShellProps = {
  eyebrow: string
  title: string
  description: string
  children: ReactNode
}

export function AuthShell({
  eyebrow,
  title,
  description,
  children,
}: AuthShellProps) {
  return (
    <div className="auth-shell">
      <aside className="auth-shell__brand">
        <img
          className="auth-shell__photo"
          src="/images/web-assets/terraces.jpg"
          alt=""
          aria-hidden="true"
        />
        <div className="auth-shell__overlay" aria-hidden="true" />

        <div className="auth-shell__brand-content">
          <a className="auth-shell__logo" href="/" aria-label="SIPAT home">
            <BrandMark className="auth-shell__mark" />
            <span>SIPAT</span>
          </a>

          <div className="auth-shell__message">
            <p className="admin-eyebrow admin-eyebrow--light">City administration</p>
            <h1>{title}</h1>
            <p>{description}</p>
          </div>

          <p className="auth-shell__fineprint">
            Restricted workspace · Authorized personnel only
          </p>
        </div>
      </aside>

      <main className="auth-shell__panel">
        <div className="auth-shell__panel-inner">
          <div className="auth-shell__mobile-brand">
            <BrandMark className="auth-shell__mobile-mark" />
            <span>SIPAT City Admin</span>
          </div>

          <div className="auth-shell__form">{children}</div>

          <div className="auth-shell__meta">
            <span>{eyebrow}</span>
            <a href="/">← Back to the public site</a>
          </div>
        </div>
      </main>
    </div>
  )
}
