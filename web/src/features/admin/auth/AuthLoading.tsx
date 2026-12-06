import { BrandMark } from '@/shared/components/ui/BrandMark'

type AuthLoadingProps = {
  label: string
}

export function AuthLoading({ label }: AuthLoadingProps) {
  return (
    <div className="auth-loading" role="status" aria-live="polite">
      <div className="auth-loading__brand">
        <BrandMark className="auth-loading__mark" />
        <span>SIPAT</span>
      </div>
      <span className="auth-loading__spinner" aria-hidden="true" />
      <p>{label}</p>
    </div>
  )
}
