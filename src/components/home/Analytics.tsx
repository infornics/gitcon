export default function Analytics() {
  const langs = [
    { name: "TypeScript", pct: 72.4, accent: true },
    { name: "CSS", pct: 15.8 },
    { name: "Other", pct: 11.8 },
  ];
  return (
    <section className="capability">
      <div>
        <h2>Projects and languages</h2>
        <p>Understand where your work lands and what it is written in.</p>
      </div>
      <div className="cap-list">
        <div className="cap-item">
          <div className="cap-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <div>
            <h3>Contributed accounts</h3>
            <p>The organizations and owners you commit to most, including shared work.</p>
          </div>
        </div>
        <div className="cap-item">
          <div className="cap-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /><path d="M3.27 6.96 12 12.01l8.73-5.05M12 22.08V12" />
            </svg>
          </div>
          <div>
            <h3>Language mix</h3>
            <p>Share of each language across your repositories and how your stack shifts.</p>
          </div>
        </div>
      </div>
      <div className="cap-demo" aria-hidden="true">
        <div className="flex flex-col gap-3">
          {langs.map((l) => (
            <div key={l.name}>
              <div className="flex justify-between text-sm mb-1.5">
                <span>{l.name}</span>
                <span className="font-mono text-text-muted">{l.pct}%</span>
              </div>
              <div className="bar-track">
                <div
                  className={`bar-fill ${l.accent ? "" : "neutral"}`}
                  style={{ width: `${l.pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
