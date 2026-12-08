import { footerColumns, footerContent } from '../../content'
import { BrandMark } from '@/shared/components/ui/BrandMark'
import './Footer.css'

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__top">
          <div className="footer__brand">
            <a
              className="footer__logo"
              href="#top"
              aria-label="SIPAT — back to top"
            >
              <BrandMark className="footer__mark" />
              <span>SIPAT</span>
            </a>
            <p className="footer__tagline">{footerContent.tagline}</p>
          </div>

          {footerColumns.map((column) => (
            <div className="footer__column" key={column.title}>
              <h2 className="footer__heading">{column.title}</h2>
              <ul className="footer__links">
                {column.links.map((link) => (
                  <li key={`${column.title}-${link.label}`}>
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="footer__bottom">
          <p>© {new Date().getFullYear()} SIPAT. All rights reserved.</p>
          <ul className="footer__legal">
            <li>
              <a href="#privacy">Privacy</a>
            </li>
            <li>
              <a href="#terms">Terms</a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
