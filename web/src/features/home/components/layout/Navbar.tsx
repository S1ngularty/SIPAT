import { useEffect, useState } from 'react'
import { navigation } from '../../content'
import { BrandMark } from '@/shared/components/ui/BrandMark'
import { Button } from '@/shared/components/ui/Button'
import './Navbar.css'

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  const closeMenu = () => setMenuOpen(false)

  useEffect(() => {
    if (!menuOpen) {
      return
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [menuOpen])

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <a
          className="navbar__brand"
          href="#top"
          aria-label="SIPAT — back to top"
          onClick={closeMenu}
        >
          <BrandMark className="navbar__mark" />
          <span className="navbar__wordmark">SIPAT</span>
        </a>

        <nav className="navbar__nav" aria-label="Primary">
          <ul className="navbar__links">
            {navigation.map((item) => (
              <li key={item.href}>
                <a className="navbar__link" href={item.href}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="navbar__actions">
          <Button href="#get-started" className="navbar__cta">
            Get started
          </Button>
          <button
            type="button"
            className="navbar__toggle"
            aria-expanded={menuOpen}
            aria-controls="primary-menu-mobile"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      <div
        id="primary-menu-mobile"
        className="navbar__mobile"
        hidden={!menuOpen}
      >
        <nav className="container" aria-label="Mobile">
          <ul className="navbar__mobile-links">
            {navigation.map((item) => (
              <li key={item.href}>
                <a href={item.href} onClick={closeMenu}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <Button href="#get-started" withArrow onClick={closeMenu}>
            Get started
          </Button>
        </nav>
      </div>
    </header>
  )
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <path
        d="M3 6h14M3 10h14M3 14h14"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <path
        d="m5 5 10 10M15 5 5 15"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}
