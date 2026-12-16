import {
  fetchOrgRepos,
  fetchTopForkedRepos,
  fetchTopStarredRepos,
  parseRepoInput,
  RepoSearchResult,
} from "@/utils/github";
import { useEffect, useState } from "react";
import { Link } from "revine";

export default function RepoLanding() {
  const [input, setInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [infornicsRepos, setInfornicsRepos] = useState<
    RepoSearchResult["items"]
  >([]);
  const [topStarredRepos, setTopStarredRepos] = useState<
    RepoSearchResult["items"]
  >([]);
  const [topForkedRepos, setTopForkedRepos] = useState<
    RepoSearchResult["items"]
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadRepos() {
      try {
        const [infornicsRes, starredRes, forkedRes] = await Promise.all([
          fetchOrgRepos("infornics", 6),
          fetchTopStarredRepos(6),
          fetchTopForkedRepos(6),
        ]);
        setInfornicsRepos(infornicsRes.items || []);
        setTopStarredRepos(starredRes.items || []);
        setTopForkedRepos(forkedRes.items || []);
      } catch (err) {
        console.error("Failed to load repositories:", err);
      } finally {
        setLoading(false);
      }
    }
    loadRepos();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = parseRepoInput(input);
    if (!parsed) {
      setError(
        "Please enter a valid format, like 'owner/repo' or a GitHub URL (e.g. facebook/react).",
      );
      return;
    }
    window.location.href = `/repo/${parsed.owner}/${parsed.name}`;
  };

  const Section = ({
    title,
    sub,
    repos,
    metric,
  }: {
    title: string;
    sub: string;
    repos: RepoSearchResult["items"];
    metric: (r: RepoSearchResult["items"][number]) => string;
  }) => (
    <section className="section">
      <div className="section-head">
        <h2>{title}</h2>
        <p>{sub}</p>
      </div>
      <div className="repo-grid">
        {loading
          ? [1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="skeleton repo-card-skel" />
            ))
          : repos.map((repo) => (
              <Link
                key={repo.id}
                href={`/repo/${repo.owner.login}/${repo.name}`}
                className="repo-card"
              >
                <div className="repo-card-top">
                  <span className="repo-lang">{repo.language || "Repository"}</span>
                  <span className="repo-metric">{metric(repo)}</span>
                </div>
                <strong>{repo.name}</strong>
                <p>{repo.description || "No description provided."}</p>
                <span className="repo-path">
                  {repo.owner.login}/{repo.name}
                </span>
              </Link>
            ))}
      </div>
    </section>
  );

  return (
    <main>
      <section className="page-hero">
        <div className="eyebrow">
          <span className="cells" aria-hidden="true">
            <i /><i /><i /><i /><i />
          </span>
          Repository analytics
        </div>
        <h1 className="tracker-title">Stats for any GitHub repository</h1>
        <p className="lede">
          Stars, forks, open issues, language breakdown and activity health for
          any public repository.
        </p>
        <form className="hero-search" onSubmit={handleSubmit}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="owner/repo or a GitHub URL"
            aria-label="Repository, as owner/repo or a GitHub URL"
            autoComplete="off"
            spellCheck={false}
          />
          <button type="submit" className="btn btn-primary">
            Analyze
          </button>
        </form>
        {error && (
          <div className="text-neg text-sm mt-3" role="alert">
            {error}
          </div>
        )}
      </section>

      {(loading || infornicsRepos.length > 0) && (
        <Section
          title="Built by Infornics"
          sub="Public repositories with the most contribution activity"
          repos={infornicsRepos}
          metric={(r) => `${(r.totalCommits || 0).toLocaleString()} commits`}
        />
      )}
      <Section
        title="Most starred"
        sub="The six most starred open source projects on GitHub"
        repos={topStarredRepos}
        metric={(r) => `${r.stargazers_count.toLocaleString()} stars`}
      />
      <Section
        title="Most forked"
        sub="The six most forked repositories on GitHub"
        repos={topForkedRepos}
        metric={(r) => `${r.forks_count.toLocaleString()} forks`}
      />
    </main>
  );
}
