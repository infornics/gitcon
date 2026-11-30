import { useEffect, useState } from "react";
import { Link, useParams } from "revine";
import {
  buildDateSeries,
  fetchContributions,
  fetchUserPrivateRepos,
  getGithubToken,
} from "../../../utils/github";

interface Repository {
  name: string;
  owner: string;
  count: number;
  isPrivate?: boolean;
}

export default function UserRepositories() {
  const { username } = useParams<{ username: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [repos, setRepos] = useState<Repository[]>([]);

  useEffect(() => {
    if (username) {
      loadRepositories(username);
    }
  }, [username]);

  async function loadRepositories(uname: string) {
    setLoading(true);
    setError(null);
    try {
      const user = await fetchContributions(uname, 365);
      const token = getGithubToken();
      let extractedRepos: Repository[] = (
        user.contributionsCollection.commitContributionsByRepository || []
      ).map((item) => ({
        name: item.repository.name,
        owner: item.repository.owner.login,
        count: item.contributions.totalCount,
        isPrivate: item.repository.isPrivate,
      }));

      if (token) {
        const { start } = buildDateSeries(365);
        const privateRepos = await fetchUserPrivateRepos(
          uname,
          token,
          start.toISOString(),
        );
        const repoMap = new Map<string, Repository>();
        extractedRepos.forEach((r) =>
          repoMap.set(`${r.owner.toLowerCase()}/${r.name.toLowerCase()}`, r),
        );

        privateRepos.forEach((pr) => {
          const key = `${pr.owner.toLowerCase()}/${pr.name.toLowerCase()}`;
          const existing = repoMap.get(key);
          if (existing) {
            existing.isPrivate = pr.isPrivate || existing.isPrivate;
            existing.count = Math.max(existing.count, pr.count);
          } else if (pr.count > 0) {
            repoMap.set(key, {
              name: pr.name,
              owner: pr.owner,
              count: pr.count,
              isPrivate: pr.isPrivate,
            });
          }
        });

        extractedRepos = Array.from(repoMap.values()).filter((r) => r.count > 0);
      }

      extractedRepos.sort((a, b) => b.count - a.count);

      setRepos(extractedRepos);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <main className="py-8">
        <div className="flex flex-col gap-6">
          <div className="panel skeleton h-[500px] rounded-xl" />
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-500 mb-2">Error</h2>
          <p className="opacity-70">{error}</p>
          <Link href={`/user/${username}`} className="btn btn-primary mt-4">
            Back to profile
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="py-8">
      <div className="flex flex-col gap-6">
        <div className="panel">
          <div className="panel-head flex justify-between items-center flex-wrap gap-4">
            <div>
              <h2>All Repositories</h2>
              <p className="text-sm">
                Complete breakdown of repositories with commit contributions by{" "}
                <strong>@{username}</strong> in the past year.
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <div className="text-xs opacity-60 uppercase tracking-wider">
                  Total Repos
                </div>
                <div className="font-bold text-primary font-mono">
                  {repos.length}
                </div>
              </div>
              <Link
                href={`/user/${username}`}
                className="btn btn-secondary !py-1.5 !px-4 !text-xs inline-flex items-center gap-1.5"
              >
                ← Back to Profile
              </Link>
              <Link
                href={`/user/${username}/readme`}
                className="btn btn-primary !py-1.5 !px-3.5 !text-xs inline-flex items-center gap-1.5"
                title="Create GitHub Profile README"
              >
                <span>Profile README</span>
              </Link>
            </div>
          </div>

          <div className="mt-8">
            {/* Top 3 Highlighted Grid */}
            {repos.length > 0 && (
              <div className="mb-10">
                <div className="label mb-4 opacity-75">Top 3 Repositories</div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {repos.slice(0, 3).map((repo, i) => {
                    const badge =
                      i === 0
                        ? {
                            label: "Most Contributions",
                            color: "#ffd700",
                          }
                        : i === 1
                          ? {
                              label: "#2 Most Contributions",
                              color: "#c0c0c0",
                            }
                          : {
                              label: "#3 Most Contributions",
                              color: "#cd7f32",
                            };

                    return (
                      <Link
                        key={i}
                        href={`/repo/${repo.owner}/${repo.name}`}
                        className="p-6 rounded-2xl border flex flex-col gap-4 hover:border-primary/40 transition-colors duration-200 group text-inherit no-underline"
                        style={{
                          background: `radial-gradient(circle at top right, color-mix(in oklab, var(--color-primary) 6%, var(--color-surface-2)), var(--color-surface-2))`,
                          borderColor: badge.color + "35",
                          boxShadow: `0 10px 30px ${badge.color}0a`,
                        }}
                      >
                        <div className="flex justify-between items-center">
                          <span
                            className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5"
                            style={{ color: badge.color }}
                          >
                            {badge.label}
                          </span>
                          <div className="flex items-center gap-1 bg-primary/10 text-primary px-2.5 py-0.5 rounded-full font-mono text-xs font-bold shrink-0">
                            {repo.count} commits
                          </div>
                        </div>

                        <div className="flex justify-between items-end mt-2">
                          <div className="flex flex-col min-w-0">
                            <strong className="text-lg font-bold truncate group-hover:text-primary transition-colors tracking-tight inline-flex items-center gap-2">
                              {repo.name}
                              {repo.isPrivate && (
                                <span
                                  className="inline-flex items-center justify-center p-1 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20 shrink-0 opacity-80 hover:opacity-100 transition-opacity"
                                  title="Private repository"
                                >
                                  <svg
                                    width="11"
                                    height="11"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  >
                                    <rect
                                      x="3"
                                      y="11"
                                      width="18"
                                      height="11"
                                      rx="2"
                                      ry="2"
                                    />
                                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                                  </svg>
                                </span>
                              )}
                            </strong>
                            <span className="text-xs opacity-60 truncate mt-0.5">
                              {repo.owner}
                            </span>
                          </div>

                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="opacity-0 group-hover:opacity-60 transition-opacity duration-300 shrink-0 mb-1"
                          >
                            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                            <polyline points="15 3 21 3 21 9" />
                            <line x1="10" y1="14" x2="21" y2="3" />
                          </svg>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Other Repositories Grid */}
            {repos.length > 3 && (
              <div>
                <div className="label mb-4 opacity-75">Other Repositories</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {repos.slice(3).map((repo, i) => (
                    <Link
                      key={i}
                      href={`/repo/${repo.owner}/${repo.name}`}
                      className="p-5 rounded-xl bg-surface-2 border border-white/5 flex justify-between items-center hover:border-primary/20 hover:scale-[1.01] transition-all duration-300 group text-inherit no-underline"
                    >
                      <div className="flex flex-col min-w-0">
                        <strong className="text-base truncate group-hover:text-primary transition-colors inline-flex items-center gap-2">
                          {repo.name}
                          {repo.isPrivate && (
                            <span
                              className="inline-flex items-center justify-center p-1 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20 shrink-0 opacity-80 hover:opacity-100 transition-opacity"
                              title="Private repository"
                            >
                              <svg
                                width="11"
                                height="11"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <rect
                                  x="3"
                                  y="11"
                                  width="18"
                                  height="11"
                                  rx="2"
                                  ry="2"
                                />
                                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                              </svg>
                            </span>
                          )}
                        </strong>
                        <span className="text-xs opacity-60 truncate">
                          {repo.owner}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <div className="flex flex-col items-end">
                          <strong className="font-mono text-primary text-lg leading-none">
                            {repo.count}
                          </strong>
                          <span className="text-[10px] opacity-40 uppercase tracking-wider mt-1">
                            commits
                          </span>
                        </div>
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="opacity-0 group-hover:opacity-60 transition-opacity duration-300"
                        >
                          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                          <polyline points="15 3 21 3 21 9" />
                          <line x1="10" y1="14" x2="21" y2="3" />
                        </svg>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {repos.length === 0 && (
              <div className="text-center py-12 text-muted">
                No repository data found for this user.
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
