import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import Result from "../components/Result";

export default function Dashboard() {
  const [file, setFile] = useState(null);
  const [jd, setJd] = useState("");
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const loadHistory = () =>
    api
      .get("/analyze/history")
      .then((r) => setHistory(r.data))
      .catch(() => navigate("/login"));

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      navigate("/login");
      return;
    }
    loadHistory();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!file) return setError("Please choose your resume PDF");
    if (jd.trim().length < 80) return setError("Paste the full job description");

    const fd = new FormData();
    fd.append("resume", file);
    fd.append("jd", jd);
    fd.append("title", title);

    setLoading(true);
    try {
      const res = await api.post("/analyze", fd);
      setResult(res.data);
      loadHistory();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
    setLoading(false);
  };

  const open = async (id) => {
    try {
      const r = await api.get(`/analyze/${id}`);
      setResult(r.data);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError("Could not open this analysis");
    }
  };

  const remove = async (id) => {
    await api.delete(`/analyze/${id}`);
    if (result && result.id === id) setResult(null);
    loadHistory();
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="wrap">
      <header className="top">
        <h1 className="brand">HireFit<span>.</span></h1>
        <div className="who">
          <span className="mono">{user.name}</span>
          <button className="btn ghost small" onClick={logout}>Logout</button>
        </div>
      </header>

      <div className="grid">
        <div>
          <form className="card" onSubmit={submit}>
            <h2>Check a resume</h2>

            <label className="drop">
              <input type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files[0])} />
              <b>{file ? file.name : "Choose your resume (PDF)"}</b>
              <span className="mono">Max 5 MB</span>
            </label>

            <input placeholder="Job title (optional)" value={title} onChange={(e) => setTitle(e.target.value)} />
            <textarea rows="9" placeholder="Paste the full job description here..." value={jd} onChange={(e) => setJd(e.target.value)} />

            <button className="btn fire" disabled={loading}>
              {loading ? "Analyzing..." : "Analyze my fit"}
            </button>
            {error && <p className="err">{error}</p>}
          </form>

          <div className="card">
            <h2>History</h2>
            {history.length === 0 && <p className="muted">No analyses yet.</p>}
            {history.map((h) => (
              <div className="hist" key={h._id}>
                <div onClick={() => open(h._id)}>
                  <b>{h.title}</b>
                  <span className="mono">{new Date(h.createdAt).toLocaleDateString()}</span>
                </div>
                <em>{h.score}</em>
                <button onClick={() => remove(h._id)} title="Delete">x</button>
              </div>
            ))}
          </div>
        </div>

        <div>
          {result ? (
            <Result key={result.id} data={result} />
          ) : (
            <div className="card empty">
              <h2>Your result shows here</h2>
              <p className="muted">
                Upload your resume and paste a job description. You get a match score, missing skills, and fixes.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}