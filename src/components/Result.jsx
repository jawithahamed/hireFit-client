import { useEffect, useState } from "react";

const C = 2 * Math.PI * 54;

export default function Result({ data }) {
  const [p, setP] = useState(0);
  const [on, setOn] = useState(false);

  useEffect(() => {
    let raf;
    const t0 = performance.now();
    const f = (t) => {
      const x = Math.min((t - t0) / 1300, 1);
      setP(Math.round((1 - Math.pow(1 - x, 3)) * data.score));
      if (x < 1) raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
    const timer = setTimeout(() => setOn(true), 100);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, [data.score]);

  const color =
    data.score >= 80 ? "var(--pine)" : data.score >= 60 ? "var(--sun)" : "var(--fire)";

  const bars = [
    ["Keywords", data.keywordScore],
    ["Sections", data.sectionScore],
    ["Quality", data.qualityScore],
  ];

  return (
    <div className="card result">
      <p className="mono">{data.title}</p>

      <div className="scoreRow">
        <div className="ring">
          <svg viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="54" className="track" />
            <circle
              cx="60" cy="60" r="54" className="arc"
              stroke={color}
              strokeDasharray={C}
              strokeDashoffset={C * (1 - p / 100)}
            />
          </svg>
          <div className="num">{p}<small>/100</small></div>
        </div>
        <div>
          <h2>{data.label}</h2>
          <p className="muted">
            {data.matched.length} of {data.matched.length + data.missing.length} required skills found
          </p>
        </div>
      </div>

      <div className="bars">
        {bars.map(([name, val]) => (
          <div key={name}>
            <div className="barHead"><span>{name}</span><b>{val}%</b></div>
            <div className="bar"><i style={{ width: on ? val + "%" : "0%" }} /></div>
          </div>
        ))}
      </div>

      <h3>Matched skills</h3>
      <div className="chips">
        {data.matched.length ? data.matched.map((s) => <span key={s} className="chip good">{s}</span>) : <span className="muted">None found</span>}
      </div>

      <h3>Missing skills</h3>
      <div className="chips">
        {data.missing.length ? data.missing.map((s) => <span key={s} className="chip miss">{s}</span>) : <span className="muted">Nothing missing</span>}
      </div>

      <h3>Resume checks</h3>
      <ul className="checks">
        {Object.entries(data.sections).map(([k, ok]) => (
          <li key={k} className={ok ? "ok" : "no"}>{ok ? "✓" : "✗"} {k}</li>
        ))}
      </ul>

      <h3>How to improve</h3>
      <ol className="tips">
        {data.suggestions.map((s, i) => <li key={i}>{s}</li>)}
      </ol>

      <p className="mono foot">
        {data.stats.pages} page | {data.stats.actionVerbs} action verbs | {data.stats.metrics} numbers
      </p>
    </div>
  );
}