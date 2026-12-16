import { Link } from "revine";

// 14 x 7 contribution grid with a gap where a page should be
const GRID = [
  "00110021100322",
  "01211232113221",
  "12232343224333",
  "23344434334444",
  "12233000023344",
  "01122000012233",
  "00111000001122",
];

export default function NotFound() {
  return (
    <main className="center-stage">
      <div className="stage-inner rise">
        <div className="cell-art" aria-hidden="true">
          {GRID.join("").split("").map((c, i) => (
            <i key={i} className={c === "0" ? "" : `l${c}`} />
          ))}
        </div>
        <h1>This page is missing from the graph</h1>
        <p>
          The address may be mistyped, or the page has moved. Search for a user
          or repository from the top bar, or head back to the start.
        </p>
        <div className="hero-actions">
          <Link href="/" className="btn btn-primary">
            Back to Gitcon
          </Link>
          <Link href="/repo" className="btn btn-secondary">
            Browse repo stats
          </Link>
        </div>
      </div>
    </main>
  );
}
