import { useEffect, useState } from "react";
import axios from "axios";

const API = "http://127.0.0.1:8000"; // or "http://localhost:8000"

type SearchResult = {
  score: number;
  text: string;
  url?: string;
  type?: string;
  [k: string]: unknown;
};

export default function App() {
  const [health, setHealth] = useState("checking…");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [busy, setBusy] = useState(false);

  const [textDocs, setTextDocs] = useState("");
  const [urlList, setUrlList] = useState("");
  const [indexing, setIndexing] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await axios.get(`${API}/health`);
        setHealth(`✅ OK — ${data.docs_indexed} chunks, model: ${data.model}`);
      } catch {
        setHealth("❌ Cannot reach API on port 8000");
      }
    })();
  }, []);

  const runSearch = async () => {
    if (!query.trim()) return;
    setBusy(true);
    try {
      const { data } = await axios.post(`${API}/search`, { query, k: 5 });
      setResults(data.results || []);
    } catch {
      alert("Search failed. Make sure the FastAPI server is running on port 8000.");
    } finally {
      setBusy(false);
    }
  };

  const indexText = async () => {
    const docs = textDocs
      .split(/\n-{3,}\n/gi)
      .map(s => s.trim())
      .filter(Boolean);

    if (!docs.length) {
      alert("Add at least one text document to index.");
      return;
    }
    setIndexing(true);
    try {
      const { data } = await axios.post(`${API}/index/text`, { docs });
      alert(`Indexed ${data.added_chunks} chunks. Total: ${data.total}`);
      setTextDocs("");
      const h = await axios.get(`${API}/health`);
      setHealth(`✅ OK — ${h.data.docs_indexed} chunks, model: ${h.data.model}`);
    } catch {
      alert("Index text failed. Check backend logs.");
    } finally {
      setIndexing(false);
    }
  };

  const indexUrls = async () => {
    const urls = urlList
      .split(/\s|,|\n/gi)
      .map(u => u.trim())
      .filter(Boolean);

    if (!urls.length) {
      alert("Enter one or more URLs (separated by newline, comma, or spaces).");
      return;
    }
    setIndexing(true);
    try {
      const { data } = await axios.post(`${API}/index/url`, { urls });
      alert(`Indexed ${data.added_chunks} chunks. Total: ${data.total}`);
      setUrlList("");
      const h = await axios.get(`${API}/health`);
      setHealth(`✅ OK — ${h.data.docs_indexed} chunks, model: ${h.data.model}`);
    } catch {
      alert("Index URL(s) failed. Check backend logs and CORS.");
    } finally {
      setIndexing(false);
    }
  };

  return (
    <div style={{ maxWidth: 980, margin: "0 auto", padding: 16, fontFamily: "Inter, system-ui, Arial" }}>
      <h1>🔍 AI Semantic Search</h1>
      <div style={{ fontSize: 13, color: "#555", marginBottom: 16 }}>{health}</div>

      <section style={{ border: "1px solid #e5e7eb", borderRadius: 12, padding: 16, marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>Search</h2>
        <div style={{ display: "flex", gap: 8 }}>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask anything…"
            style={{ flex: 1, padding: 10, borderRadius: 8, border: "1px solid #ddd" }}
          />
          <button
            onClick={runSearch}
            disabled={!query.trim() || busy}
            style={{ padding: "10px 14px", borderRadius: 8, background: "#111827", color: "white" }}
          >
            {busy ? "Searching…" : "Search"}
          </button>
        </div>

        <div style={{ marginTop: 16, display: "grid", gap: 12 }}>
          {results.map((r, i) => (
            <div key={i} style={{ border: "1px solid #eee", borderRadius: 8, padding: 12 }}>
              <div style={{ fontSize: 12, color: "#666" }}>
                score: <b>{r.score}</b> {r.url ? `• ${r.url}` : r.type ? `• ${r.type}` : ""}
              </div>
              <div style={{ marginTop: 8, whiteSpace: "pre-wrap" }}>
                {String(r.text).slice(0, 900)}
                {String(r.text).length > 900 ? "…" : ""}
              </div>
            </div>
          ))}
          {results.length === 0 && <div style={{ color: "#666" }}>No results yet — try a query after indexing.</div>}
        </div>
      </section>

      <section style={{ border: "1px solid #e5e7eb", borderRadius: 12, padding: 16, marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>Index Text</h2>
        <p style={{ marginTop: 0, fontSize: 13, color: "#555" }}>
          Paste one or more documents. Separate multiple docs with a line containing at least three dashes:
          <code> --- </code>
        </p>
        <textarea
          value={textDocs}
          onChange={(e) => setTextDocs(e.target.value)}
          placeholder={"Doc A...\n---\nDoc B...\n---\nDoc C..."}
          rows={8}
          style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #ddd", fontFamily: "inherit" }}
        />
        <div style={{ marginTop: 8 }}>
          <button
            onClick={indexText}
            disabled={indexing || !textDocs.trim()}
            style={{ padding: "10px 14px", borderRadius: 8, background: "#2563eb", color: "white" }}
          >
            {indexing ? "Indexing…" : "Index Text"}
          </button>
        </div>
      </section>

      <section style={{ border: "1px solid #e5e7eb", borderRadius: 12, padding: 16 }}>
        <h2 style={{ marginTop: 0 }}>Index URLs</h2>
        <p style={{ marginTop: 0, fontSize: 13, color: "#555" }}>
          Enter one or more URLs (separated by newline, comma, or spaces).
        </p>
        <textarea
          value={urlList}
          onChange={(e) => setUrlList(e.target.value)}
          placeholder={"https://example.com/article-1\nhttps://example.com/blog-post"}
          rows={4}
          style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #ddd", fontFamily: "inherit" }}
        />
        <div style={{ marginTop: 8 }}>
          <button
            onClick={indexUrls}
            disabled={indexing || !urlList.trim()}
            style={{ padding: "10px 14px", borderRadius: 8, background: "#2563eb", color: "white" }}
          >
            {indexing ? "Indexing…" : "Index URLs"}
          </button>
        </div>
      </section>
    </div>
  );
}
