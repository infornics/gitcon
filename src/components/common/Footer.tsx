import { Link } from "revine";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="app-footer">
      <div className="footer-content">
        <div className="footer-brand">
          <Link className="brand" href="/" aria-label="Gitcon home">
            <div className="brand-mark" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path
                  fill="currentColor"
                  fillRule="evenodd"
                  d="M 12 2.5 C 17.247 2.5 21.5 6.753 21.5 12 C 21.5 12.8 21.4 13.5 21.2 14.2 L 17.2 14.2 C 17.4 13.5 17.5 12.8 17.5 12 C 17.5 8.962 15.038 6.5 12 6.5 C 8.962 6.5 6.5 8.962 6.5 12 C 6.5 15.038 8.962 17.5 12 17.5 C 13.8 17.5 15.3 16.7 16.3 15.4 L 12 15.4 L 12 11.4 L 20.8 11.4 C 20.9 11.6 21 11.8 21 12 C 21 16.971 16.971 21.5 12 21.5 C 6.753 21.5 2.5 17.247 2.5 12 C 2.5 6.753 6.753 2.5 12 2.5 Z"
                />
                <circle cx="12" cy="12" r="1.8" fill="currentColor" />
              </svg>
            </div>
            <strong>Gitcon</strong>
          </Link>
          <p className="footer-tagline">
            GitHub activity, repository and language stats for any developer.
          </p>
        </div>

        <div className="footer-nav">
          <div className="footer-group">
            <h4>Company</h4>
            <Link
              href="https://infornics.com/marketplace"
              target="_blank"
              rel="noopener noreferrer"
            >
              Infornics Marketplace
            </Link>
            <Link
              href="https://infornics.com/about"
              target="_blank"
              rel="noopener noreferrer"
            >
              About
            </Link>
            <Link
              href="https://github.com/infornics/gitcon"
              target="_blank"
              rel="noopener noreferrer"
            >
              Gitcon on GitHub
            </Link>
          </div>
          <div className="footer-group">
            <h4>Connect</h4>
            <Link
              href="https://www.linkedin.com/company/infornics"
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn
            </Link>
            <Link
              href="https://instagram.com/infornicsofficial"
              target="_blank"
              rel="noopener noreferrer"
            >
              Instagram
            </Link>
            <Link
              href="https://infornics.com/contact"
              target="_blank"
              rel="noopener noreferrer"
            >
              Contact
            </Link>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="copyright">
          © {currentYear} Gitcon
        </div>
        <div className="made-with">
          Built by Infornics in India
        </div>
      </div>
    </footer>
  );
}
