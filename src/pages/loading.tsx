export default function Loading() {
  return (
    <main aria-busy="true" aria-label="Loading">
      <section className="hero">
        <div>
          <div className="skeleton" style={{ width: 200, height: 16, borderRadius: 6 }} />
          <div className="skeleton" style={{ width: "86%", height: 56, borderRadius: 10, marginTop: 20 }} />
          <div className="skeleton" style={{ width: "64%", height: 56, borderRadius: 10, marginTop: 8 }} />
          <div className="skeleton" style={{ width: "70%", height: 18, borderRadius: 6, marginTop: 24 }} />
          <div className="skeleton" style={{ width: "100%", maxWidth: 512, height: 60, borderRadius: 14, marginTop: 32 }} />
        </div>
        <aside className="hero-card">
          <div className="hero-card-header">
            <div className="who">
              <div className="avatar skeleton" />
              <div className="flex flex-col gap-2">
                <div className="skeleton" style={{ width: 140, height: 14, borderRadius: 6 }} />
                <div className="skeleton" style={{ width: 90, height: 12, borderRadius: 6 }} />
              </div>
            </div>
          </div>
          <div className="skeleton" style={{ width: "100%", height: 130, borderRadius: 10, marginTop: 20 }} />
          <div className="mini-kpis">
            {[0, 1, 2].map((i) => (
              <div key={i} className="skeleton" style={{ height: 68, borderRadius: 10 }} />
            ))}
          </div>
        </aside>
      </section>
      <section className="section">
        <div className="skeleton" style={{ width: "100%", height: 400, borderRadius: 16 }} />
      </section>
    </main>
  );
}
