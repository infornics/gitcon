import type React from "react";
import { Analytics, IOSS, Rhythm } from "@/components/home";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "revine";
import { ContributionGrid } from "../components/ContributionGrid";
import Leaderboard from "../components/Leaderboard";
import { StatCard } from "../components/StatCard";
import {
  calculateStats,
  fetchContributions,
  GithubUserData,
  mergeSeries,
} from "../utils/github";

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("Loading…");
  const [userData, setUserData] = useState<GithubUserData | null>(null);
  const [series, setSeries] = useState<Array<{ date: string; count: number }>>(
    [],
  );
  const [repos, setRepos] = useState<
    Array<{ name: string; owner: string; count: number }>
  >([]);
  const [tooltip, setTooltip] = useState<{
    text: string;
    x: number;
    y: number;
    show: boolean;
  }>({
    text: "",
    x: 0,
    y: 0,
    show: false,
  });

  const graphWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scrollToEnd = () => {
      if (graphWrapRef.current) {
        graphWrapRef.current.scrollLeft = graphWrapRef.current.scrollWidth;
      }
    };
    scrollToEnd();
    const rafId = requestAnimationFrame(scrollToEnd);
    const timeoutId = setTimeout(scrollToEnd, 50);
    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timeoutId);
    };
  }, [series, loading]);

  // Fetch initial data on mount
  useEffect(() => {
    handleLoadData("rachit-bharadwaj", 365);
    if (window.location.hash === "#leaderboard") {
      setTimeout(() => {
        const el = document.getElementById("leaderboard");
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 300);
    }
  }, []);

  const stats = useMemo(() => calculateStats(series), [series]);

  const handleLoadData = async (
    targetUsername: string,
    targetRange: number,
  ) => {
    if (!targetUsername) return;
    setLoading(true);
    setStatus("Loading contribution data…");

    try {
      const user = await fetchContributions(targetUsername, targetRange);
      const merged = mergeSeries(
        targetRange,
        user.contributionsCollection.contributionCalendar.weeks,
      );
      const extractedRepos = (
        user.contributionsCollection.commitContributionsByRepository || []
      )
        .map((item) => ({
          name: item.repository.name,
          owner: item.repository.owner.login,
          count: item.contributions.totalCount,
        }))
        .sort((a, b) => b.count - a.count);

      setUserData(user);
      setSeries(merged);
      setRepos(extractedRepos);
      setStatus(
        `Loaded ${user.contributionsCollection.contributionCalendar.totalContributions.toLocaleString()} contributions for ${user.login}.`,
      );
    } catch (err: any) {
      setStatus(err.message);
    } finally {
      setLoading(false);
    }
  };

  const showTooltip = (
    day: { date: string; count: number },
    x: number,
    y: number,
  ) => {
    const dateFormatted = new Date(day.date + "T00:00:00Z").toLocaleDateString(
      undefined,
      {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
      },
    );
    setTooltip({
      text: `${day.count} contributions • ${dateFormatted}`,
      x,
      y,
      show: true,
    });
  };

  const [heroQuery, setHeroQuery] = useState("");
  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const val = heroQuery.trim();
    if (!val) return;
    window.location.href = `/search?q=${encodeURIComponent(val)}`;
  };

  const previewName = userData?.name || userData?.login || "rachit-bharadwaj";

  return (
    <>
      <main>
        <section className="hero">
          <div>
            <div className="eyebrow">
              <span className="cells" aria-hidden="true">
                <i /><i /><i /><i /><i />
              </span>
              GitHub activity dashboard
            </div>
            <h1 className="tracker-title">
              Any GitHub profile, read as a dashboard
            </h1>
            <p className="lede">
              Streaks, repository impact and language mix for any username, in
              one view.
            </p>
            <form className="hero-search" onSubmit={handleHeroSearch} role="search">
              <input
                type="text"
                value={heroQuery}
                onChange={(e) => setHeroQuery(e.target.value)}
                placeholder="GitHub username or owner/repo"
                aria-label="GitHub username or repository"
                autoComplete="off"
                spellCheck={false}
              />
              <button type="submit" className="btn btn-primary">
                View profile
              </button>
            </form>
            <div className="hero-meta">
              <span>Try</span>
              <Link href="/user/torvalds">torvalds</Link>
              <Link href="/user/rachit-bharadwaj">rachit-bharadwaj</Link>
              <a
                href="https://docs.github.com/en/account-and-profile/concepts/contributions-on-your-profile"
                target="_blank"
                rel="noopener noreferrer"
              >
                How counts work
              </a>
            </div>
          </div>

          <aside className="hero-card" aria-label="Preview of a contribution graph">
            <div className="hero-card-header">
              <div className="who">
                {userData?.avatarUrl ? (
                  <img
                    src={userData.avatarUrl}
                    alt=""
                    className="avatar"
                  />
                ) : (
                  <div className="avatar skeleton" />
                )}
                <div className="min-w-0">
                  <div className="who-name">{previewName}</div>
                  <div className="who-sub">past 12 months</div>
                </div>
              </div>
              {userData && (
                <Link href={`/user/${userData.login}`} className="link-quiet">
                  Open profile
                </Link>
              )}
            </div>
            <div className="graph-wrap" ref={graphWrapRef}>
              <ContributionGrid
                days={series.slice(-196)}
                maxCount={stats.max}
                skeleton={loading}
                onHover={showTooltip}
                onLeave={() => setTooltip((p) => ({ ...p, show: false }))}
              />
            </div>
            <div className="legend">
              <span>Less</span>
              <span className="legend-scale" aria-hidden="true">
                <span className="lvl-0" />
                <span className="lvl-1" />
                <span className="lvl-2" />
                <span className="lvl-3" />
                <span className="lvl-4" />
              </span>
              <span>More</span>
            </div>
            <div className="mini-kpis">
              <StatCard
                label="Total, past year"
                value={stats.total.toLocaleString()}
                isMini
              />
              <StatCard label="Longest streak" value={`${stats.longest} ${stats.longest === 1 ? "day" : "days"}`} isMini />
              <StatCard label="Current streak" value={`${stats.current} ${stats.current === 1 ? "day" : "days"}`} isMini />
            </div>
          </aside>
        </section>

        <section className="feature-row">
          <div>
            <h2>Repository stats</h2>
            <p>
              Inspect any open source repository: stars, forks, open issues,
              language breakdown and project details.
            </p>
          </div>
          <Link href="/repo" className="btn btn-secondary shrink-0">
            Open repo stats
          </Link>
        </section>

        <section className="section" id="leaderboard">
          <Leaderboard />
        </section>

        <section className="section" id="tracker">
          <div className="section-head">
            <h2>Beyond the contribution graph</h2>
            <p>
              Every profile also shows weekly habits, hourly focus, the
              languages you use and the accounts you contribute to.
            </p>
          </div>
          <div className="capability-grid">
            <Rhythm />
            <Analytics />
          </div>
        </section>

        <IOSS />
      </main>

      {tooltip.show && (
        <div
          className="tooltip show"
          style={{
            left: tooltip.x,
            top: tooltip.y,
            transform: "translate(12px, 12px)",
          }}
        >
          {tooltip.text}
        </div>
      )}
    </>
  );
}
