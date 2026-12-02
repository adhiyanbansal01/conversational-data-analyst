import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Bot, Copy, Database, Send, Sparkles, User, WalletCards } from "lucide-react";
import { askQuestion } from "./api";
import type { AnalyticsData } from "./types";

type Message = { role: "assistant" | "user"; text: string; result?: AnalyticsData };

const examples = [
  "Show monthly onboarding applications by customer segment",
  "Which branches have the highest rejection rate?",
  "Compare retail and SME onboarding volumes",
  "Show the top five customers by transaction value"
];

function App() {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [apiOnline, setApiOnline] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", text: "Hello! I'm your banking data analyst. Ask a business question and I'll query the sample banking database." }
  ]);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL ?? "http://localhost:4000/api"}/health`)
      .then(r => setApiOnline(r.ok)).catch(() => setApiOnline(false));
  }, []);

  async function submit(value = question) {
    const q = value.trim();
    if (!q || loading) return;
    setMessages(prev => [...prev, { role: "user", text: q }]);
    setQuestion("");
    setLoading(true);
    try {
      const response = await askQuestion(q);
      setMessages(prev => [...prev, { role: "assistant", text: response.data.summary, result: response.data }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: "assistant", text: error instanceof Error ? error.message : "Unexpected error." }]);
    } finally {
      setLoading(false);
    }
  }

  async function copyResult(result: AnalyticsData) {
    const text = `${result.title}\n${result.summary}\n${result.columns.join("\t")}\n` +
      result.rows.map(row => result.columns.map(col => row[col] ?? "").join("\t")).join("\n");
    await navigator.clipboard.writeText(text);
  }

  return <main className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-icon"><Database size={21}/></div><div><b>InsightBank</b><small>DATA INTELLIGENCE</small></div></div>
      <div className="side-label">WORKSPACE</div>
      <div className="nav-item active"><Sparkles size={17}/> Data analyst</div>
      <div className="side-label source-label">DATA SOURCES</div>
      <div className="source"><span className="source-dot"/> Banking sample DB</div>
      <div className="sidebar-bottom"><div className="avatar">DA</div><div><b>Demo Analyst</b><small>Local workspace</small></div></div>
    </aside>
    <section className="main-panel">
      <header className="topbar"><div><span className="crumb">Workspace</span><span className="slash">/</span><b>Conversational analyst</b></div>
        <div className="connection"><span className={apiOnline ? "status-dot" : "status-dot offline"}/>{apiOnline ? "API connected" : "API unavailable"}</div>
      </header>
      <div className="content">
        <div className="welcome"><div className="eyebrow"><Sparkles size={14}/> BANKING ANALYTICS ASSISTANT</div>
          <h1>Ask your data<br/><span>anything.</span></h1>
          <p>Explore onboarding performance, branch outcomes and customer transaction activity using natural language.</p>
        </div>
        <div className="examples"><div className="section-caption">TRY ASKING</div><div className="example-grid">
          {examples.map(item => <button key={item} className="example-card" onClick={() => submit(item)}><span>{item}</span><span className="arrow">↗</span></button>)}
        </div></div>
        <div className="chat-area">
          {messages.map((message, index) => <div className={`message ${message.role}`} key={index}>
            <div className="message-avatar">{message.role === "assistant" ? <Bot size={17}/> : <User size={17}/>}</div>
            <div className="message-body"><div className="message-name">{message.role === "assistant" ? "InsightBank AI" : "You"}</div>
              <p>{message.text}</p>
              {message.result && <ResultView result={message.result} onCopy={() => copyResult(message.result!)}/>}
            </div>
          </div>)}
          {loading && <div className="loading"><span/> Analysing your question and querying the database…</div>}
        </div>
        <form className="composer" onSubmit={e => { e.preventDefault(); void submit(); }}>
          <input value={question} onChange={e => setQuestion(e.target.value)} placeholder="Ask a question about your banking data…" maxLength={300}/>
          <button type="submit" disabled={!question.trim() || loading}><Send size={17}/></button>
        </form>
        <div className="disclaimer"><WalletCards size={13}/> Answers are generated from local sample data. Verify business decisions against production sources.</div>
      </div>
    </section>
  </main>;
}

function ResultView({ result, onCopy }: { result: AnalyticsData; onCopy: () => void }) {
  const firstValue = result.rows.reduce((sum, row) => sum + (typeof row.applications === "number" ? row.applications : 0), 0);
  return <div className="result-card">
    <div className="result-heading"><div><span className="result-tag">QUERY RESULT</span><h3>{result.title}</h3></div>
      <button className="copy-button" onClick={onCopy} title="Copy result"><Copy size={15}/> Copy</button></div>
    <div className="summary-kpi"><div><span>RECORDS</span><b>{result.rows.length}</b></div>
      {result.columns.includes("applications") && <div><span>TOTAL APPLICATIONS</span><b>{firstValue.toLocaleString()}</b></div>}</div>
    {result.visualization !== "table" && result.rows.length > 0 && <div className="chart-wrap">
      <ResponsiveContainer width="100%" height={240}>
        {result.visualization === "line" ?
          <LineChart data={result.rows}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey={result.columns[0]}/><YAxis/><Tooltip/><Line type="monotone" dataKey={result.columns[1]} stroke="#3978d4" strokeWidth={3} dot={{ r: 4 }}/></LineChart> :
          <BarChart data={result.rows}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey={result.columns[0]} tick={{ fontSize: 11 }}/><YAxis/><Tooltip/><Bar dataKey={result.columns[1]} fill="#3978d4" radius={[5,5,0,0]}/></BarChart>}
      </ResponsiveContainer></div>}
    <div className="table-scroll"><table><thead><tr>{result.columns.map(c => <th key={c}>{c.replaceAll("_", " ")}</th>)}</tr></thead>
      <tbody>{result.rows.map((row, i) => <tr key={i}>{result.columns.map(c => <td key={c}>{typeof row[c] === "number" ? row[c].toLocaleString() : row[c]}</td>)}</tr>)}</tbody></table></div>
    <div className="result-foot">Source: banking sample database · Intent: {result.intent}</div>
  </div>;
}

export default App;
