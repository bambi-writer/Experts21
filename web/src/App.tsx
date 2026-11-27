import { useEffect, useMemo, useRef, useState } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import data from "./generated/agents.json";
import { NeedsPasswordError, routeQuestion, setPassword, streamPost, type ChatTurn, type Plan } from "./api";

type Agent = (typeof data.agents)[number];
const AGENTS: Agent[] = data.agents;
const BY_NAME = new Map(AGENTS.map((a) => [a.name, a]));
const TEAM = "__team__";

type ExpertRun = { agent: string; brief: string; text: string; status: "waiting" | "working" | "done" | "failed" };
type TeamRun = {
  question: string;
  everyone: boolean;
  plan?: Plan;
  experts: ExpertRun[];
  synthesis: string;
  stage: "routing" | "experts" | "synthesis" | "done" | "failed";
  error?: string;
};

const STORE_KEY = "experts21.conversations.v1";

function load(): { chats: Record<string, ChatTurn[]>; team: TeamRun[] } {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignore */
  }
  return { chats: {}, team: [] };
}

function save(state: { chats: Record<string, ChatTurn[]>; team: TeamRun[] }) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    /* ignore: storage may be full or blocked */
  }
}

export default function App() {
  const initial = useMemo(load, []);
  const [selected, setSelected] = useState<string>(TEAM);
  const [chats, setChats] = useState<Record<string, ChatTurn[]>>(initial.chats);
  const [team, setTeam] = useState<TeamRun[]>(initial.team);
  const [input, setInput] = useState("");
  const [everyone, setEveryone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [askPassword, setAskPassword] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    save({ chats, team });
  }, [chats, team]);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [chats, team, selected]);

  const agent = selected === TEAM ? BY_NAME.get("orchestrator")! : BY_NAME.get(selected)!;
  const groups = data.groups
    .map((g) => ({
      name: g,
      agents: AGENTS.filter(
        (a) =>
          a.group === g &&
          (filter === "" ||
            `${a.firstName} ${a.title} ${a.name} ${a.description}`.toLowerCase().includes(filter.toLowerCase())),
      ),
    }))
    .filter((g) => g.agents.length);

  function handleError(err: unknown) {
    if (err instanceof NeedsPasswordError) {
      setAskPassword(true);
      setError("This site is password-protected. Enter the password, then send again.");
    } else if ((err as Error).name !== "AbortError") {
      setError((err as Error).message);
    }
  }

  async function sendToAgent(text: string) {
    const name = selected;
    const history = [...(chats[name] ?? []), { role: "user" as const, content: text }];
    setChats((c) => ({ ...c, [name]: [...history, { role: "assistant", content: "" }] }));
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    try {
      await streamPost("/api/chat", { agent: name, messages: history }, (full) =>
        setChats((c) => ({ ...c, [name]: [...history, { role: "assistant", content: full }] })),
      ctrl.signal);
    } catch (err) {
      const partial = (err as { partial?: string }).partial;
      setChats((c) => ({
        ...c,
        [name]: partial ? [...history, { role: "assistant", content: partial }] : history,
      }));
      handleError(err);
    }
  }

  async function sendToTeam(question: string) {
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const index = team.length;
    const update = (fn: (r: TeamRun) => TeamRun) => setTeam((t) => t.map((r, i) => (i === index ? fn(r) : r)));
    setTeam((t) => [...t, { question, everyone, experts: [], synthesis: "", stage: "routing" }]);

    try {
      // Step 1: Morgan picks the experts.
      const plan = await routeQuestion(question, everyone, ctrl.signal);
      const experts: ExpertRun[] = plan.experts.map((e) => ({ ...e, text: "", status: "working" }));
      update((r) => ({ ...r, plan, experts, stage: "experts" }));

      // Step 2: the experts work in parallel.
      const results = await Promise.all(
        plan.experts.map(async (e, i) => {
          const setExpert = (patch: Partial<ExpertRun>) =>
            update((r) => ({ ...r, experts: r.experts.map((x, j) => (j === i ? { ...x, ...patch } : x)) }));
          const content = `${e.brief}\n\nThe Director's original question: ${question}`;
          try {
            const text = await streamPost(
              "/api/chat",
              { agent: e.agent, messages: [{ role: "user", content }], teamBrief: true },
              (full) => setExpert({ text: full }),
              ctrl.signal,
            );
            setExpert({ text, status: "done" });
            return { agent: e.agent, firstName: BY_NAME.get(e.agent)?.firstName, text };
          } catch (err) {
            if (err instanceof NeedsPasswordError || (err as Error).name === "AbortError") throw err;
            const partial = (err as { partial?: string }).partial ?? "";
            setExpert({ status: "failed", text: partial || (err as Error).message });
            return { agent: e.agent, firstName: BY_NAME.get(e.agent)?.firstName, text: partial || (err as Error).message, failed: !partial };
          }
        }),
      );

      // Step 3: Morgan combines the answers.
      update((r) => ({ ...r, stage: "synthesis" }));
      await streamPost(
        "/api/synthesize",
        { question, plan, results },
        (full) => update((r) => ({ ...r, synthesis: full })),
        ctrl.signal,
      );
      update((r) => ({ ...r, stage: "done" }));
    } catch (err) {
      update((r) => ({ ...r, stage: "failed", error: (err as Error).message }));
      handleError(err);
    }
  }

  async function send() {
    const text = input.trim();
    if (!text || busy) return;
    setInput("");
    setError(null);
    setBusy(true);
    try {
      if (selected === TEAM) await sendToTeam(text);
      else await sendToAgent(text);
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  function clearConversation() {
    if (!confirm("Clear this conversation? It is stored only in this browser.")) return;
    if (selected === TEAM) setTeam([]);
    else setChats((c) => ({ ...c, [selected]: [] }));
  }

  const messages = selected === TEAM ? [] : chats[selected] ?? [];
  const isEmpty = selected === TEAM ? team.length === 0 : messages.length === 0;

  return (
    <div className={`app ${menuOpen ? "menu-open" : ""}`}>
      <aside className="sidebar">
        <div className="brand">
          <span className="logo">E21</span>
          <div>
            <div className="brand-name">Experts21</div>
            <div className="brand-sub">{AGENTS.length} experts · draft-only</div>
          </div>
          <button className="icon-btn close-menu" onClick={() => setMenuOpen(false)} aria-label="Close menu">
            ✕
          </button>
        </div>

        <button
          className={`team-btn ${selected === TEAM ? "active" : ""}`}
          onClick={() => {
            setSelected(TEAM);
            setMenuOpen(false);
          }}
        >
          <span className="team-icon">✦</span>
          <span>
            <strong>Ask the whole team</strong>
            <small>Morgan routes your question and combines the answers</small>
          </span>
        </button>

        <input
          className="filter"
          placeholder="Find an expert…"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          aria-label="Find an expert"
        />

        <nav className="agent-list">
          {groups.map((g) => (
            <section key={g.name}>
              <h3>{g.name}</h3>
              {g.agents.map((a) => (
                <button
                  key={a.name}
                  className={`agent-row ${selected === a.name ? "active" : ""}`}
                  onClick={() => {
                    setSelected(a.name);
                    setMenuOpen(false);
                  }}
                  title={a.description}
                >
                  <span className={`dot c-${a.color}`}>{a.firstName[0]}</span>
                  <span className="agent-text">
                    <span className="agent-line">
                      <strong>{a.firstName}</strong>
                      <span className={`model m-${a.model}`}>{a.modelLabel}</span>
                    </span>
                    <span className="agent-title">{a.title}</span>
                    <span className="agent-voice">{a.voice}</span>
                  </span>
                </button>
              ))}
            </section>
          ))}
        </nav>
        <div className="build-note">Agents built from the repo on {data.buildDate}</div>
      </aside>

      <main className="chat">
        <header className="chat-header">
          <button className="icon-btn open-menu" onClick={() => setMenuOpen(true)} aria-label="Open expert list">
            ☰
          </button>
          <span className={`dot big c-${agent.color}`}>{selected === TEAM ? "✦" : agent.firstName[0]}</span>
          <div className="who">
            <div className="who-name">
              {selected === TEAM ? "The whole team, led by Morgan" : `${agent.firstName} · ${agent.title}`}
              <span className={`model m-${agent.model}`}>{agent.modelLabel}</span>
            </div>
            <div className="who-style">
              {selected === TEAM
                ? "Morgan picks the experts, they work in parallel, and Morgan returns one combined answer."
                : agent.style}
            </div>
          </div>
          {!isEmpty && (
            <button className="text-btn" onClick={clearConversation}>
              Clear
            </button>
          )}
        </header>

        <div className="messages">
          {isEmpty && <Welcome agent={selected === TEAM ? null : agent} onPick={setInput} />}

          {selected !== TEAM &&
            messages.map((m, i) => (
              <div key={i} className={`msg ${m.role}`}>
                {m.role === "assistant" && <div className="msg-author">{agent.firstName}</div>}
                {m.content ? (
                  m.role === "assistant" ? (
                    <Markdown remarkPlugins={[remarkGfm]}>{m.content}</Markdown>
                  ) : (
                    <p>{m.content}</p>
                  )
                ) : (
                  <Thinking label={`${agent.firstName} is reading their knowledge folder…`} />
                )}
              </div>
            ))}

          {selected === TEAM && team.map((run, i) => <TeamRunView key={i} run={run} />)}

          {error && (
            <div className="error" role="alert">
              {error}
            </div>
          )}
          <div ref={endRef} />
        </div>

        {askPassword && (
          <form
            className="password"
            onSubmit={(e) => {
              e.preventDefault();
              const v = new FormData(e.currentTarget).get("pw");
              setPassword(String(v ?? ""));
              setAskPassword(false);
              setError(null);
            }}
          >
            <label>
              Site password
              <input name="pw" type="password" autoFocus />
            </label>
            <button type="submit">Save</button>
          </form>
        )}

        <footer className="composer">
          {selected === TEAM && (
            <label className="everyone">
              <input type="checkbox" checked={everyone} onChange={(e) => setEveryone(e.target.checked)} />
              Every voice in the room (one expert per group, slower and costs more)
            </label>
          )}
          <div className="composer-row">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              placeholder={selected === TEAM ? "Ask the whole team…" : `Ask ${agent.firstName}…`}
              rows={3}
              disabled={busy}
            />
            {busy ? (
              <button className="send stop" onClick={() => abortRef.current?.abort()}>
                Stop
              </button>
            ) : (
              <button className="send" onClick={send} disabled={!input.trim()}>
                Send
              </button>
            )}
          </div>
          <div className="draft-note">
            Everything here is a <strong>draft</strong>. Nothing is sent, posted or published from this app. Conversations
            stay in this browser.
          </div>
        </footer>
      </main>
    </div>
  );
}

function Thinking({ label }: { label: string }) {
  return (
    <div className="thinking">
      <span className="pulse" />
      {label}
    </div>
  );
}

function Welcome({ agent, onPick }: { agent: Agent | null; onPick: (s: string) => void }) {
  const examples = agent
    ? [`What's in your knowledge folder, and what should I add?`, `What can you help me with this week?`]
    : [
        "Plan how we pitch our new Florida insurance research nationally: a plain-language summary, the 5 best reporters, two draft pitches and a Dean LinkedIn post.",
        "The Fed just cut rates. Should we engage, who is our best expert, and draft the “available now” notes.",
        "What are the three highest-impact things my team should do next quarter to hit all three goals?",
      ];
  return (
    <div className="welcome">
      {agent ? (
        <>
          <h2>
            {agent.firstName}, {agent.title}
          </h2>
          <p>{agent.description}</p>
          <dl>
            <dt>Voice</dt>
            <dd>{agent.voice}</dd>
            <dt>Working style</dt>
            <dd>{agent.style}</dd>
            <dt>Brain</dt>
            <dd>{agent.modelLabel}</dd>
            <dt>Knowledge folder</dt>
            <dd>
              {agent.knowledgeFiles.length
                ? agent.knowledgeFiles.join(", ")
                : `Empty. Add documents to knowledge/${agent.name}/ in the repository, then redeploy.`}
            </dd>
          </dl>
        </>
      ) : (
        <>
          <h2>Ask the whole team</h2>
          <p>
            Morgan, the orchestrator, reads your question, brings in the right experts (usually 2–4), runs them in
            parallel, and combines their work into one answer that shows where they disagree.
          </p>
        </>
      )}
      <div className="examples">
        {examples.map((e) => (
          <button key={e} onClick={() => onPick(e)}>
            {e}
          </button>
        ))}
      </div>
    </div>
  );
}

function TeamRunView({ run }: { run: TeamRun }) {
  return (
    <div className="team-run">
      <div className="msg user">
        <p>{run.question}</p>
      </div>

      <div className="plan">
        <div className="msg-author">Morgan's plan</div>
        {run.plan ? (
          <>
            <p>
              <strong>Goal:</strong> {run.plan.goal}
            </p>
            <p>{run.plan.note}</p>
          </>
        ) : run.stage === "routing" ? (
          <Thinking label="Morgan is choosing the experts…" />
        ) : null}
      </div>

      {run.experts.length > 0 && (
        <div className="expert-grid">
          {run.experts.map((e) => {
            const a = BY_NAME.get(e.agent);
            return (
              <details key={e.agent} className={`expert-card s-${e.status}`} open={e.status === "working"}>
                <summary>
                  <span className={`dot c-${a?.color ?? "blue"}`}>{a?.firstName[0]}</span>
                  <span>
                    <strong>{a?.firstName}</strong> · {a?.title}
                  </span>
                  <span className="status">
                    {e.status === "working" ? "working…" : e.status === "done" ? "done" : e.status === "failed" ? "failed" : ""}
                  </span>
                </summary>
                <div className="brief">
                  <strong>Brief from Morgan:</strong> {e.brief}
                </div>
                {e.text ? <Markdown remarkPlugins={[remarkGfm]}>{e.text}</Markdown> : <Thinking label="Reading…" />}
              </details>
            );
          })}
        </div>
      )}

      {(run.stage === "synthesis" || run.synthesis) && (
        <div className="msg assistant synthesis">
          <div className="msg-author">Morgan · combined answer</div>
          {run.synthesis ? (
            <Markdown remarkPlugins={[remarkGfm]}>{run.synthesis}</Markdown>
          ) : (
            <Thinking label="Morgan is combining the answers…" />
          )}
        </div>
      )}

      {run.stage === "failed" && run.error && <div className="error">{run.error}</div>}
    </div>
  );
}
