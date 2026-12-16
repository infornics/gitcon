import { useEffect, useState } from "react";
import { useNavigate } from "revine";
import hardcodedUsers from "../constants/users.json";
import { calculateStats, fetchGlobalLeaderboard } from "../utils/github";


interface LeaderboardUser {
  login: string;
  name: string;
  avatarUrl: string;
  totalContributions: number;
  longestStreak: number;
  currentStreak: number;
  followers: number;
}

export default function Leaderboard() {
  const navigate = useNavigate();
  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [showGuide, setShowGuide] = useState(false);
  const rowsPerPage = 10;

  useEffect(() => {
    async function loadLeaderboard() {
      try {
        const topUsers = await fetchGlobalLeaderboard(10, hardcodedUsers);
        const results = topUsers.map((data) => {
          const merged =
            data.contributionsCollection.contributionCalendar.weeks.flatMap(
              (w) =>
                w.contributionDays.map((d) => ({
                  date: d.date,
                  count: d.contributionCount,
                })),
            );
          const stats = calculateStats(merged);
          return {
            login: data.login,
            name: data.name || data.login,
            avatarUrl: data.avatarUrl,
            totalContributions:
              data.contributionsCollection.contributionCalendar
                .totalContributions,
            longestStreak: stats.longest,
            currentStreak: stats.current,
            followers: data.followers?.totalCount || 0,
          };
        });

        setUsers(
          results
            .filter((u) => u.totalContributions > 0)
            .sort((a, b) => b.totalContributions - a.totalContributions),
        );
      } catch (error) {
        console.error("Failed to load leaderboard:", error);
      } finally {
        setLoading(false);
      }
    }
    loadLeaderboard();
  }, []);

  const totalPages = Math.ceil(users.length / rowsPerPage);
  const paginatedUsers = users.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage,
  );

  const guide = (
    <div className="guide-note text-sm">
      <button
        type="button"
        onClick={() => setShowGuide((v) => !v)}
        aria-expanded={showGuide}
        className="link-quiet inline-flex items-center gap-1.5"
      >
        Want to see your name here?
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            transform: showGuide ? "rotate(180deg)" : "none",
            transition: "transform 200ms var(--ease)",
          }}
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {showGuide && (
        <p className="mt-2 text-text-muted">
          Add your GitHub username to{" "}
          <a
            href="https://github.com/infornics/gitcon/blob/main/src/constants/users.json"
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-text bg-surface-2 px-1.5 py-0.5 rounded-md text-xs hover:text-primary"
          >
            src/constants/users.json
          </a>{" "}
          and open a pull request.
        </p>
      )}
    </div>
  );

  const head = (
    <div className="panel-head">
      <div>
        <h2>Global leaderboard</h2>
        <p>
          {loading
            ? "Loading top contributors"
            : "Top developers by yearly contributions and consistency"}
        </p>
      </div>
      {guide}
    </div>
  );

  const thead = (
    <thead>
      <tr>
        <th className="w-14">#</th>
        <th>Developer</th>
        <th className="num">Contributions</th>
        <th className="num">Longest streak</th>
        <th className="num">Current streak</th>
        <th className="num">Followers</th>
      </tr>
    </thead>
  );

  if (loading) {
    return (
      <section className="panel leaderboard-panel">
        {head}
        <div className="leaderboard-table-wrapper">
          <table className="leaderboard-table">
            {thead}
            <tbody>
              {[1, 2, 3, 4, 5].map((i) => (
                <tr key={i}>
                  <td className="rank">
                    <div className="skeleton h-4 w-5 rounded" />
                  </td>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="skeleton w-9 h-9 rounded-full shrink-0" />
                      <div className="flex flex-col gap-1.5">
                        <div className="skeleton h-3.5 w-28 rounded" />
                        <div className="skeleton h-3 w-20 rounded" />
                      </div>
                    </div>
                  </td>
                  {[0, 1, 2, 3].map((n) => (
                    <td key={n} className="num">
                      <div className="skeleton h-4 w-14 rounded ml-auto" />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    );
  }

  return (
    <section className="panel leaderboard-panel">
      {head}
      <div className="leaderboard-table-wrapper">
        <table className="leaderboard-table">
          {thead}
          <tbody>
            {paginatedUsers.map((user, i) => {
              const globalRank = (currentPage - 1) * rowsPerPage + i + 1;
              return (
                <tr
                  key={user.login}
                  className="cursor-pointer"
                  tabIndex={0}
                  onClick={() => navigate(`/user/${user.login}`)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") navigate(`/user/${user.login}`);
                  }}
                >
                  <td className={`rank ${globalRank === 1 ? "gold" : ""}`}>
                    {globalRank}
                  </td>
                  <td>
                    <div className="flex items-center gap-3">
                      <img
                        src={user.avatarUrl}
                        alt=""
                        className="w-9 h-9 rounded-full border border-line object-cover"
                      />
                      <div>
                        <div className="font-medium leading-tight">{user.name}</div>
                        <div className="text-xs text-text-faint font-mono mt-0.5">
                          @{user.login}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="num font-mono text-text">
                    {user.totalContributions.toLocaleString()}
                  </td>
                  <td className="num font-mono text-text-muted">
                    {user.longestStreak} days
                  </td>
                  <td className="num font-mono text-text-muted">
                    {user.currentStreak} days
                  </td>
                  <td className="num font-mono text-text-muted">
                    {user.followers.toLocaleString()}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button
            className="pagination-btn"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </button>
          <span className="page-info">
            Page {currentPage} of {totalPages}
          </span>
          <button
            className="pagination-btn"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </button>
        </div>
      )}
    </section>
  );
}
