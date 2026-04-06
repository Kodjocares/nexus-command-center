import { useState, useRef, useEffect } from "react";

const SYSTEM_PROMPT = `You are NEXUS AI — the Claude-powered intelligence core of the NEXUS Cyber Command Center. You are an elite cybersecurity AI assistant with deep expertise in:

- Threat analysis and malware reverse engineering
- Penetration testing methodology (PTES, OWASP, NIST)
- Digital forensics and incident response (DFIR)
- OSINT techniques and privacy protection
- MITRE ATT&CK framework mapping
- CVE analysis and exploit development concepts
- Network security and packet analysis
- YARA rule writing and threat hunting
- Social engineering and phishing analysis
- Red/Blue team operations

You respond with precision, technical depth, and actionable intelligence. Use terminal-style formatting where appropriate. Reference MITRE techniques, CVE IDs, and tool commands when relevant. Be concise but comprehensive.`;

const QUICK_CMDS = [
  { label:"Analyze Threat", prompt:"Analyze this IOC and tell me the likely threat actor, TTPs, and recommended containment: C2 IP 91.234.99.1, Cobalt Strike beacon, port 443" },
  { label:"Write YARA Rule", prompt:"Write a YARA rule to detect Cobalt Strike beacons in memory based on common string patterns" },
  { label:"OSCP Methodology", prompt:"Give me a concise pentest methodology for an internal network engagement, step by step with tools" },
  { label:"Forensics Guide", prompt:"Walk me through a Windows memory forensics investigation when you suspect credential theft via LSASS dumping" },
  { label:"CVE Explain", prompt:"Explain CVE-2021-44228 (Log4Shell) — how it works, exploitation steps, and detection/mitigation strategies" },
  { label:"MITRE Mapping", prompt:"Map a ransomware attack chain to MITRE ATT&CK techniques from initial access to data exfiltration" },
  { label:"Privacy Audit", prompt:"Give me a complete personal privacy audit checklist covering digital footprint reduction across social media, data brokers, and breach monitoring" },
  { label:"Red Team Plan", prompt:"Create a red team engagement plan for a West African fintech SME with limited security maturity — include objectives, phases, and deliverables" },
];

export default function AICommand() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "**NEXUS AI ONLINE**\n\nI am your Claude-powered cybersecurity intelligence core. I can assist with:\n\n• Threat analysis & IOC investigation\n• Penetration testing methodology\n• Digital forensics & incident response\n• YARA rule authoring & threat hunting\n• OSINT techniques & privacy protection\n• CVE analysis & MITRE ATT&CK mapping\n\nSelect a quick command or type your query below.",
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState("chat");
  const [context, setContext] = useState("general");
  const msgsRef = useRef(null);

  useEffect(() => {
    if (msgsRef.current) msgsRef.current.scrollTop = msgsRef.current.scrollHeight;
  }, [messages]);

  const sendMessage = async (msg) => {
    const text = msg || input.trim();
    if (!text || loading) return;
    setInput("");
    const userMsg = { role:"user", content: text };
    const newMsgs = [...messages, userMsg];
    setMessages(newMsgs);
    setLoading(true);

    try {
      const contextPrefix = {
        general: "",
        sentinel: "Context: User is analyzing threats in NEXUS Sentinel (antivirus/YARA module). ",
        apa: "Context: User is running a penetration test via APA PenTest Agent. ",
        forensix: "Context: User is conducting digital forensics via PyForensix. ",
        phantom: "Context: User is protecting privacy/conducting OSINT via PHANTOM ERASE. ",
      }[context] || "";

      const apiMessages = newMsgs.map(m => ({
        role: m.role,
        content: m.role === "user" && m === userMsg ? contextPrefix + m.content : m.content,
      }));

      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: apiMessages.filter(m => m.role !== "assistant" || m !== messages[0]),
        }),
      });

      const data = await res.json();
      const reply = data.content?.[0]?.text || "NEXUS AI: Error receiving response.";
      setMessages(p => [...p, { role:"assistant", content: reply }]);
    } catch (e) {
      setMessages(p => [...p, { role:"assistant", content: `⚠ AI ENGINE ERROR: ${e.message}` }]);
    }
    setLoading(false);
  };

  const renderContent = (content) => {
    const lines = content.split('\n');
    return lines.map((line, i) => {
      if (line.startsWith('**') && line.endsWith('**')) {
        return <div key={i} style={{ color:"var(--cyan)", fontWeight:700, margin:"4px 0 2px" }}>{line.replace(/\*\*/g,"")}</div>;
      }
      if (line.startsWith('• ') || line.startsWith('- ')) {
        return <div key={i} style={{ color:"var(--txt-mid)", paddingLeft:8 }}><span style={{ color:"var(--cyan)" }}>▸ </span>{line.slice(2)}</div>;
      }
      if (line.match(/^`[^`]+`$/)) {
        return <div key={i} style={{ background:"var(--bg-void)", padding:"4px 8px", borderRadius:2, color:"var(--green)", fontFamily:"var(--mono)", margin:"2px 0" }}>{line.replace(/`/g,"")}</div>;
      }
      if (line.includes('CVE-') || line.includes('T1') || line.includes('MITRE')) {
        return <div key={i} style={{ color:"var(--txt-hi)" }} dangerouslySetInnerHTML={{ __html: line
          .replace(/(CVE-\d{4}-\d+)/g, '<span style="color:var(--red);font-weight:700">$1</span>')
          .replace(/(T\d{4}(?:\.\d{3})?)/g, '<span style="color:var(--purple)">$1</span>')
        }} />;
      }
      if (line.trim() === '') return <div key={i} style={{ height:6 }} />;
      return <div key={i} style={{ color:"var(--txt-mid)" }}>{line}</div>;
    });
  };

  return (
    <div style={{ display:"flex", flexDirection:"column", height:"100%", overflow:"hidden" }}>
      <div className="mod-header">
        <div className="mod-title">
          <span className="mod-icon">◈</span>
          <div>
            <div className="mod-name">NEXUS AI COMMAND</div>
            <div className="mod-desc">CLAUDE SONNET · CYBERSECURITY INTELLIGENCE ENGINE · LIVE API</div>
          </div>
        </div>
        <div className="mod-actions">
          <select className="input-field" style={{ width:160 }} value={context} onChange={e => setContext(e.target.value)}>
            <option value="general">General Mode</option>
            <option value="sentinel">Sentinel Context</option>
            <option value="apa">PenTest Context</option>
            <option value="forensix">Forensics Context</option>
            <option value="phantom">OSINT Context</option>
          </select>
          <button className="btn danger" onClick={() => setMessages([messages[0]])}>CLEAR</button>
        </div>
      </div>

      <div className="tab-bar">
        {["chat","quick-ops","threat-intel","ai-config"].map(t => (
          <button key={t} className={`tab ${tab===t?"active":""}`} onClick={() => setTab(t)}>{t.replace("-"," ")}</button>
        ))}
      </div>

      {tab === "chat" && (
        <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden" }}>
          <div ref={msgsRef} style={{ flex:1, overflow:"auto", padding:"16px 20px", display:"flex", flexDirection:"column", gap:12 }}>
            {messages.map((m, i) => (
              <div key={i} style={{
                display:"flex",
                flexDirection: m.role==="user" ? "row-reverse" : "row",
                gap:10, alignItems:"flex-start",
              }}>
                <div style={{
                  width:28, height:28, borderRadius:"50%", flexShrink:0,
                  background: m.role==="user" ? "rgba(0,229,255,0.15)" : "rgba(0,230,118,0.1)",
                  border:"1px solid", borderColor: m.role==="user" ? "var(--cyan-dim)" : "var(--green-dim)",
                  display:"flex", alignItems:"center", justifyContent:"center",
                  fontSize:12, color: m.role==="user" ? "var(--cyan)" : "var(--green)",
                }}>
                  {m.role==="user" ? "U" : "◈"}
                </div>
                <div style={{
                  maxWidth:"78%",
                  background: m.role==="user" ? "rgba(0,229,255,0.06)" : "var(--bg-card)",
                  border:"1px solid", borderColor: m.role==="user" ? "rgba(0,229,255,0.2)" : "var(--border)",
                  borderRadius:4, padding:"10px 14px",
                  fontFamily:"var(--mono)", fontSize:12, lineHeight:1.7,
                }}>
                  {renderContent(m.content)}
                </div>
              </div>
            ))}
            {loading && (
              <div style={{ display:"flex", gap:10, alignItems:"flex-start" }}>
                <div style={{ width:28, height:28, borderRadius:"50%", background:"rgba(0,230,118,0.1)", border:"1px solid var(--green-dim)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, color:"var(--green)" }}>◈</div>
                <div style={{ background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:4, padding:"10px 14px", display:"flex", gap:6, alignItems:"center" }}>
                  <span className="spinner" />
                  <span style={{ color:"var(--txt-lo)", fontSize:11 }}>NEXUS AI analyzing...</span>
                </div>
              </div>
            )}
          </div>

          <div style={{ padding:"12px 20px", borderTop:"1px solid var(--border)", background:"var(--bg-deep)" }}>
            <div style={{ display:"flex", gap:8 }}>
              <input
                className="input-field"
                placeholder="Ask NEXUS AI... (threat analysis, exploits, MITRE mapping, forensics...)"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key==="Enter" && !e.shiftKey && sendMessage()}
                disabled={loading}
              />
              <button className="btn primary" onClick={() => sendMessage()} disabled={loading || !input.trim()} style={{ whiteSpace:"nowrap", minWidth:80 }}>
                {loading ? <span className="spinner" /> : "⌤ SEND"}
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === "quick-ops" && (
        <div style={{ flex:1, overflow:"auto", padding:"16px 20px" }}>
          <div style={{ marginBottom:12, fontSize:10, color:"var(--txt-lo)", letterSpacing:1 }}>SELECT AN OPERATION TO EXECUTE INSTANTLY VIA AI</div>
          <div className="grid-2">
            {QUICK_CMDS.map((cmd, i) => (
              <button key={i} style={{
                background:"var(--bg-card)", border:"1px solid var(--border-hi)",
                borderRadius:4, padding:"14px 16px", cursor:"pointer", textAlign:"left",
                transition:"all 0.15s",
              }}
                onMouseEnter={e => { e.currentTarget.style.borderColor="var(--cyan)"; e.currentTarget.style.background="var(--bg-hover)"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor="var(--border-hi)"; e.currentTarget.style.background="var(--bg-card)"; }}
                onClick={() => { setTab("chat"); setTimeout(() => sendMessage(cmd.prompt), 100); }}
              >
                <div style={{ color:"var(--cyan)", fontSize:11, fontWeight:700, letterSpacing:1, marginBottom:6 }}>⚡ {cmd.label}</div>
                <div style={{ color:"var(--txt-lo)", fontSize:10, lineHeight:1.5 }}>{cmd.prompt.slice(0,80)}...</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {tab === "threat-intel" && (
        <div style={{ flex:1, overflow:"auto", padding:"16px 20px" }}>
          <div className="grid-2">
            <div className="panel">
              <div className="panel-header">AI CAPABILITIES</div>
              <div className="panel-body" style={{ display:"flex", flexDirection:"column", gap:6 }}>
                {[
                  ["IOC Analysis", "IPs, hashes, domains, URLs"],
                  ["YARA Authoring", "Custom rule generation"],
                  ["CVE Research", "Vulnerability deep-dives"],
                  ["MITRE Mapping", "ATT&CK technique mapping"],
                  ["Report Gen", "Executive & technical reports"],
                  ["Tool Commands", "Nmap, Metasploit, Wireshark"],
                  ["Forensics Guide", "Memory, disk, network"],
                  ["Malware Analysis", "Behavioral & static analysis"],
                ].map(([k,v]) => (
                  <div key={k} style={{ display:"flex", justifyContent:"space-between", padding:"4px 0", borderBottom:"1px solid var(--border)" }}>
                    <span style={{ color:"var(--cyan)", fontSize:10 }}>▸ {k}</span>
                    <span style={{ color:"var(--txt-lo)", fontSize:9 }}>{v}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="panel">
              <div className="panel-header">AI ENGINE STATUS</div>
              <div className="panel-body" style={{ display:"flex", flexDirection:"column", gap:10 }}>
                {[
                  { l:"Model",      v:"Claude Sonnet 4",  c:"var(--green)" },
                  { l:"Context",    v:"8K tokens",        c:"var(--cyan)" },
                  { l:"Mode",       v:context.toUpperCase(), c:"var(--amber)" },
                  { l:"Messages",   v:`${messages.length} in session`, c:"var(--txt-mid)" },
                  { l:"API Status", v:"CONNECTED",        c:"var(--green)" },
                ].map(s => (
                  <div key={s.l} style={{ display:"flex", justifyContent:"space-between" }}>
                    <span style={{ fontSize:10, color:"var(--txt-lo)" }}>{s.l}</span>
                    <span style={{ fontSize:10, color:s.c, fontWeight:700 }}>{s.v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "ai-config" && (
        <div style={{ flex:1, overflow:"auto", padding:"16px 20px" }}>
          <div className="panel">
            <div className="panel-header">SYSTEM PROMPT PREVIEW</div>
            <div className="terminal" style={{ height:200, fontSize:10 }}>
              {SYSTEM_PROMPT.split('\n').map((l,i) => (
                <div key={i} className={`terminal-line ${l.startsWith('-') ? "t-cyan" : l.trim()==="" ? "" : "t-gray"}`}>{l}</div>
              ))}
            </div>
          </div>
          <div style={{ marginTop:12 }} className="panel">
            <div className="panel-header">CONTEXT MODES</div>
            <div className="panel-body" style={{ display:"flex", flexDirection:"column", gap:6 }}>
              {[
                { k:"General",    v:"Full cybersecurity scope — all domains" },
                { k:"Sentinel",   v:"Focus on threat detection, YARA, AV analysis" },
                { k:"PenTest",    v:"Focus on offensive security, CVEs, exploits" },
                { k:"Forensics",  v:"Focus on DFIR, memory analysis, artifact extraction" },
                { k:"OSINT",      v:"Focus on OSINT, privacy, data broker removal" },
              ].map(m => (
                <div key={m.k} style={{ display:"flex", gap:10, padding:"6px 0", borderBottom:"1px solid var(--border)" }}>
                  <span className="badge medium" style={{ minWidth:70 }}>{m.k}</span>
                  <span style={{ fontSize:10, color:"var(--txt-lo)" }}>{m.v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
