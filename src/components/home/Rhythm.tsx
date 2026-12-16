export default function Rhythm() {
  // Relative activity by weekday, Monday to Sunday
  const week = [
    { d: "Mon", h: 55 },
    { d: "Tue", h: 80 },
    { d: "Wed", h: 100 },
    { d: "Thu", h: 72 },
    { d: "Fri", h: 48 },
    { d: "Sat", h: 20 },
    { d: "Sun", h: 28 },
  ];
  return (
    <section className="capability">
      <div>
        <h2>Rhythm and habits</h2>
        <p>See when you code and how consistently.</p>
      </div>
      <div className="cap-list">
        <div className="cap-item">
          <div className="cap-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
          </div>
          <div>
            <h3>Weekly rhythm</h3>
            <p>Your busiest weekdays, active streaks and day-of-week averages.</p>
          </div>
        </div>
        <div className="cap-item">
          <div className="cap-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" />
            </svg>
          </div>
          <div>
            <h3>Hourly focus</h3>
            <p>Commit density by hour, so you can tell a morning coder from a night owl.</p>
          </div>
        </div>
      </div>
      <div className="cap-demo" aria-hidden="true">
        <div className="flex items-end gap-2 h-20">
          {week.map((w) => (
            <div key={w.d} className="flex-1 flex flex-col justify-end h-full">
              <div
                className="rounded-[4px]"
                style={{
                  height: `${w.h}%`,
                  background: w.h === 100 ? "var(--color-primary)" : "var(--color-surface-offset)",
                }}
              />
            </div>
          ))}
        </div>
        <div className="flex gap-2 mt-2 text-xs text-text-faint font-mono">
          {week.map((w) => (
            <span key={w.d} className="flex-1 text-center">
              {w.d}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
