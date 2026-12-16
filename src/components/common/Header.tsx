import { hasCustomGithubToken, setGithubToken } from "@/utils/github";
import { useEffect, useState } from "react";
import { HiKey } from "react-icons/hi2";
import { Link, useLocation } from "revine";

export default function Header() {
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof window !== "undefined") {
      const savedTheme = localStorage.getItem("theme") as "light" | "dark";
      if (savedTheme) return savedTheme;
      return "dark";
    }
    return "dark";
  });

  const location = useLocation();
  const path = location.pathname;
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showTokenModal, setShowTokenModal] = useState(false);
  const [hasToken, setHasToken] = useState(false);
  const [tokenInput, setTokenInput] = useState("");
  const [saveMessage, setSaveMessage] = useState("");

  useEffect(() => {
    setHasToken(hasCustomGithubToken());
    if (typeof window !== "undefined") {
      setTokenInput(localStorage.getItem("gitcon_pat") || "");
    }
  }, []);

  const handleSaveToken = (e: React.FormEvent) => {
    e.preventDefault();
    setGithubToken(tokenInput);
    setHasToken(hasCustomGithubToken());
    setSaveMessage("Token saved. Reloading…");
    setTimeout(() => {
      setShowTokenModal(false);
      setSaveMessage("");
      window.location.reload();
    }, 1000);
  };

  const handleClearToken = () => {
    setGithubToken("");
    setTokenInput("");
    setHasToken(false);
    setSaveMessage("Token removed. Reloading…");
    setTimeout(() => {
      setShowTokenModal(false);
      setSaveMessage("");
      window.location.reload();
    }, 1000);
  };

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const [query, setQuery] = useState(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      return params.get("q") || "";
    }
    return "";
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      if (window.location.pathname === "/search") {
        const params = new URLSearchParams(window.location.search);
        setQuery(params.get("q") || "");
      } else {
        setQuery("");
      }
    }
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      const typing =
        el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable);
      if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        document.getElementById("global-search-input")?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const val = query.trim();
    if (!val) return;
    window.location.href = `/search?q=${encodeURIComponent(val)}`;
  };

  const handleLeaderboardClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (window.location.pathname === "/") {
      const el = document.getElementById("leaderboard");
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      window.location.href = "/#leaderboard";
    }
  };

  const isActive = (href: string) =>
    href === "/" ? path === "/" : path === href || path.startsWith(href + "/");

  return (
    <>
    <header className={`site-header ${scrolled ? "scrolled" : ""}`}>
      <div className="header-inner">
        <Link className="brand" href="/" aria-label="Gitcon home">
          <div className="brand-mark" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
              <path
                fill="currentColor"
                fillRule="evenodd"
                d="M 12 2.5 C 17.247 2.5 21.5 6.753 21.5 12 C 21.5 12.8 21.4 13.5 21.2 14.2 L 17.2 14.2 C 17.4 13.5 17.5 12.8 17.5 12 C 17.5 8.962 15.038 6.5 12 6.5 C 8.962 6.5 6.5 8.962 6.5 12 C 6.5 15.038 8.962 17.5 12 17.5 C 13.8 17.5 15.3 16.7 16.3 15.4 L 12 15.4 L 12 11.4 L 20.8 11.4 C 20.9 11.6 21 11.8 21 12 C 21 16.971 16.971 21.5 12 21.5 C 6.753 21.5 2.5 17.247 2.5 12 C 2.5 6.753 6.753 2.5 12 2.5 Z"
              />
              <circle cx="12" cy="12" r="1.8" fill="currentColor" />
            </svg>
          </div>
          <div className="brand-copy">
            <strong>Gitcon</strong>
          </div>
        </Link>

        <nav className="site-nav" aria-label="Primary">
          <a
            href="/#leaderboard"
            onClick={handleLeaderboardClick}
            className="nav-link"
          >
            Leaderboard
          </a>
          <Link
            href="/repo"
            className="nav-link"
            aria-current={isActive("/repo") ? "page" : undefined}
          >
            Repo stats
          </Link>
          <Link
            href="/readme"
            className="nav-link"
            aria-current={isActive("/readme") ? "page" : undefined}
          >
            README generator
          </Link>
        </nav>

        <form className="header-search" onSubmit={handleSearch} role="search">
          <input
            id="global-search-input"
            type="text"
            placeholder="Search user or owner/repo"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search GitHub username or repository"
            autoComplete="off"
          />
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7.5"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <span className="keycap" aria-hidden="true">/</span>
        </form>

        <div className="header-actions">
          <button
            onClick={() => setShowTokenModal(true)}
            className={`token-btn ${hasToken ? "active" : ""}`}
            title="Add a GitHub personal access token to include private repositories"
          >
            <span className="dot" aria-hidden="true" />
            <span className="label-text">{hasToken ? "Token active" : "Access token"}</span>
          </button>
          <a
            href="https://github.com/infornics/gitcon"
            target="_blank"
            rel="noopener noreferrer"
            className="icon-btn gh-link"
            aria-label="Gitcon on GitHub"
            title="Gitcon on GitHub"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
            </svg>
          </a>
          <button
            className="icon-btn"
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            aria-label="Toggle theme"
            title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          >
            {theme === "light" ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="4"></circle>
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
              </svg>
            )}
          </button>
          <button
            className="icon-btn menu-btn"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Menu"
            aria-expanded={menuOpen}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              {menuOpen ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="mobile-menu">
          <a
            href="/#leaderboard"
            onClick={(e) => {
              setMenuOpen(false);
              handleLeaderboardClick(e);
            }}
            className="nav-link"
          >
            Leaderboard
          </a>
          <Link href="/repo" className="nav-link" onClick={() => setMenuOpen(false)}>
            Repo stats
          </Link>
          <Link href="/readme" className="nav-link" onClick={() => setMenuOpen(false)}>
            README generator
          </Link>
          <button
            className="nav-link"
            onClick={() => {
              setMenuOpen(false);
              setShowTokenModal(true);
            }}
          >
            {hasToken ? "Token active" : "Access token"}
          </button>
          <a
            href="https://github.com/infornics/gitcon"
            target="_blank"
            rel="noopener noreferrer"
            className="nav-link"
          >
            Gitcon on GitHub
          </a>
        </div>
      )}

    </header>

      {showTokenModal && (
        <div
          onClick={() => setShowTokenModal(false)}
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-scrim cursor-pointer"
          role="dialog"
          aria-modal="true"
          aria-label="GitHub access token"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="achievement-modal-card cursor-default"
          >
            <div className="achievement-modal-header">
              <div className="flex items-center gap-3">
                <div className="achievement-modal-icon-badge">
                  <HiKey className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg">GitHub access token</h3>
                  <p className="text-sm text-text-muted">
                    Include private repositories in your stats
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowTokenModal(false)}
                className="modal-close-btn"
                aria-label="Close"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSaveToken}>
              <div className="achievement-modal-body">
                <p className="text-sm text-text-muted leading-relaxed mb-5">
                  Paste a personal access token with the{" "}
                  <code className="text-text bg-surface-2 px-1.5 py-0.5 rounded-md text-xs">
                    repo
                  </code>{" "}
                  scope. It stays in this browser and is never sent anywhere
                  except GitHub.
                </p>
                <label htmlFor="pat-input">
                  Personal access token (classic or fine-grained)
                </label>
                <input
                  id="pat-input"
                  type="password"
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  placeholder="ghp_… or github_pat_…"
                  className="tracker-input font-mono"
                  autoFocus
                />
                {saveMessage && (
                  <div className="mt-4 text-sm text-pos" role="status">
                    {saveMessage}
                  </div>
                )}
              </div>

              <div className="achievement-modal-footer flex items-center justify-between">
                {hasToken ? (
                  <button
                    type="button"
                    onClick={handleClearToken}
                    className="text-sm text-neg hover:underline"
                  >
                    Remove token
                  </button>
                ) : (
                  <span />
                )}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowTokenModal(false)}
                    className="btn btn-secondary"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Save token
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
