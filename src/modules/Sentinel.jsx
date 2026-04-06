import { useState, useEffect, useRef } from "react";

const THREATS = [
  { id:1, name:"Trojan.Win32.AgentTesla", severity:"critical", source:"192.168.1.45", type:"Malware", ts:"00:03:12", mitre:"T1059.003", status:"blocked" },
  { id:2, name:"Suspicious LSASS Access", severity:"high",     source:"10.0.0.22",    type:"Credential", ts:"00:07:44", mitre:"T1003.001", status:"flagged" },
  { id:3, name:"Outbound IRC C2 Traffic",  severity:"critical", source:"10.0.0.55",    type:"C2",         ts:"00:11:02", mitre:"T1071.003", status:"blocked" },
  { id:4, name:"YARA: Cobalt Strike Beacon",severity:"high",   source:"DISK:/tmp/a.exe",type:"YARA",     ts:"00:15:30", mitre:"T1055",     status:"quarantine" },
  { id:5, name:"Port Scan Detected",        severity:"medium", source:"203.0.113.7",   type:"Recon",      ts:"00:19:11", mitre:"T1046",     status:"monitoring" },
  { id:6, name:"Brute Force - RDP",         severity:"high",   source:"185.199.108.0", type:"Auth",       ts:"00:22:55", mitre:"T1110.001", status:"blocked" },
  { id:7, name:"Base64 Encoded Powershell", severity:"medium", source:"10.0.0.30",     type:"Evasion",    ts:"00:25:01", mitre:"T1027",     status:"flagged" },
];

const YARA_RULES = [
  { name:"rule_cobalt_beacon",   hits:2, last:"2min ago",  sev:"critical" },
  { name:"rule_mimikatz_strings",hits:0, last:"Never",     sev:"high" },
  { name:"rule_njrat_mutex",     hits:1, last:"15min ago", sev:"high" },
  { name:"rule_emotet_macros",   hits:3, last:"1hr ago",   sev:"critical" },
  { name:"rule_base64_ps_exec",  hits:5, last:"25min ago", sev:"medium" },
  { name:"rule_ransomware_ext",  hits:0, last:"Never",     sev:"high" },
  { name:"rule_webshell_php",    hits:1, last:"2hr ago",   sev:"medium" },
];

const LOGS = [
  "[00:03:12] ⚠ YARA MATCH → Trojan.Win32.AgentTesla on pid:4823",
  "[00:07:44] ⚠ HIGH → LSASS memory access from svchost.exe (pid:1204)",
  "[00:11:02] ⛔ BLOCKED → Outbound IRC port 6667 → 91.234.x.x",
  "[00:15:30] ⚠ YARA → Cobalt Strike pattern in /tmp/a.exe SHA:d3a8f...",
  "[00:19:11] ℹ RECON → 1240 SYN packets from 203.0.113.7 (port scan)",
  "[00:22:55] ⛔ BLOCKED → 342 failed RDP auths from 185.199.108.0",
  "[00:25:01] ⚠ EVASION → Encoded PS exec via WMI, base64 payload",
  "[00:28:00] ✓ SENTINEL → Real-time monitoring active, 847 events/min",
];

export default function Sentinel({ setAlerts }) {
  const [tab, setTab] = useState("overview");
  const [scanProg, setScanProg] = useState(0);
  const [scanning, setScanning] = useState(false);
  const [vtInput, setVtInput] = useState("");
  const [vtResult, setVtResult] = useState(null);
  const [vtLoading, setVtLoading] = useState(false);
  const [logs, setLogs] = useState(LOGS);
  const logRef = useRef(null);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [logs]);

  const runScan = () => {
    setScanning(true); setScanProg(0);
    const iv = setInterval(() => {
      setScanProg(p => {
        if (p >= 100) { clearInterval(iv); setScanning(false); return 100; }
        return p + Math.random() * 12;
      });
    }, 200);
    addLog("[SCAN] Full system scan initiated...");
    setTimeout(() => addLog("[SCAN] ✓ 14,823 files scanned · 3 threats found"), 2500);
  };

  const addLog = (msg) => {
    const ts = new Date().toTimeString().slice(0,8);
    setLogs(l => [...l, `[${ts}] ${msg}`]);
  };

  const vtLookup = async () => {
    if (!vtInput.trim()) return;
    setVtLoading(true); setVtResult(null);
    await new Promise(r => setTimeout(r, 1200));
    setVtResult({
      hash: vtInput.trim(),
      detections: Math.floor(Math.random() * 30),
      total: 72,
      verdict: Math.random() > 0.5 ? "MALICIOUS" : "CLEAN",
      families: ["Trojan", "Downloader"],
      firstSeen: "2024-11-03",
    });
    setVtLoading(false);
  };

  return (
    <div style={{ display:"flex", flexDirection:"column", height:"100%", overflow:"hidden" }}>
      <div className="mod-header">
        <div className="mod-title">
          <span className="mod-icon">🛡</span>
          <div>
            <div className="mod-name">NEXUS SENTINEL v2.0</div>
            <div className="mod-desc">REAL-TIME THREAT MONITORING · YARA ENGINE · ANTIVIRUS</div>
          </div>
        </div>
        <div className="mod-actions">
          <span className="badge critical pulse">3 CRITICAL</span>
          <button className="btn primary" onClick={runScan} disabled={scanning}>
            {scanning ? <><span className="spinner" /> SCANNING...</> : "▶ FULL SCAN"}
          </button>
        </div>
      </div>

      <div className="tab-bar">
        {["overview","threats","yara","virustotal","live-log"].map(t => (
          <button key={t} className={`tab ${tab===t?"active":""}`} onClick={() => setTab(t)}>
            {t.replace("-"," ")}
          </button>
        ))}
      </div>

      <div style={{ flex:1, overflow:"auto", padding:"16px 20px" }}>
        {tab === "overview" && <SentinelOverview scanning={scanning} scanProg={scanProg} />}
        {tab === "threats"  && <ThreatTable threats={THREATS} />}
        {tab === "yara"     && <YaraPanel rules={YARA_RULES} />}
        {tab === "virustotal" && (
          <VTPanel input={vtInput} setInput={setVtInput} onLookup={vtLookup} loading={vtLoading} result={vtResult} />
        )}
        {tab === "live-log" && <LiveLog logs={logs} logRef={logRef} />}
      </div>
    </div>
  );
}

function SentinelOverview({ scanning, scanProg }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
      <div className="grid-4">
        {[
          { l:"Threats Blocked", v:"127", s:"Last 24h", c:"#ff1744" },
          { l:"Files Scanned",   v:"847K", s:"Today",   c:"#00e5ff" },
          { l:"YARA Rules",      v:"7",    s:"Active",  c:"#ffab00" },
          { l:"Events/Min",      v:"847",  s:"Live",    c:"#00e676" },
        ].map(s => (
          <div key={s.l} className="stat-card">
            <div className="stat-label">{s.l}</div>
            <div className="stat-val" style={{ color:s.c }}>{s.v}</div>
            <div className="stat-sub">{s.s}</div>
          </div>
        ))}
      </div>

      {scanning && (
        <div className="panel">
          <div className="panel-header">SYSTEM SCAN IN PROGRESS</div>
          <div className="panel-body">
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
              <span style={{ color:"var(--cyan)", fontSize:11 }}>Scanning file system...</span>
              <span style={{ color:"var(--txt-mid)", fontSize:11 }}>{Math.min(100, Math.round(scanProg))}%</span>
            </div>
            <div className="prog-bar">
              <div className="prog-fill cyan" style={{ width:`${Math.min(100, scanProg)}%` }} />
            </div>
          </div>
        </div>
      )}

      <div className="grid-2">
        <div className="panel">
          <div className="panel-header">THREAT DISTRIBUTION</div>
          <div className="panel-body" style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {[
              { l:"Malware",    v:42, c:"red" },
              { l:"C2 Traffic", v:28, c:"amber" },
              { l:"Credential", v:19, c:"cyan" },
              { l:"Recon",      v:11, c:"green" },
            ].map(b => (
              <div key={b.l}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:3 }}>
                  <span style={{ fontSize:10, color:"var(--txt-mid)" }}>{b.l}</span>
                  <span style={{ fontSize:10, color:"var(--txt-lo)" }}>{b.v}%</span>
                </div>
                <div className="prog-bar">
                  <div className={`prog-fill ${b.c}`} style={{ width:`${b.v}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">MITRE ATT&CK COVERAGE</div>
          <div className="panel-body">
            {["TA0001 Initial Access","TA0002 Execution","TA0003 Persistence","TA0005 Defense Evasion","TA0006 Credential Access","TA0011 C2"].map(tactic => (
              <div key={tactic} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"4px 0", borderBottom:"1px solid var(--border)" }}>
                <span style={{ fontSize:10, color:"var(--txt-mid)" }}>{tactic}</span>
                <span className="badge medium">MONITORED</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ThreatTable({ threats }) {
  return (
    <div className="panel">
      <div className="panel-header">THREAT INTELLIGENCE FEED <span style={{ color:"var(--green)" }}>● LIVE</span></div>
      <table className="data-table">
        <thead>
          <tr><th>THREAT NAME</th><th>SEVERITY</th><th>SOURCE</th><th>TYPE</th><th>MITRE</th><th>STATUS</th></tr>
        </thead>
        <tbody>
          {threats.map(t => (
            <tr key={t.id}>
              <td style={{ color:"var(--txt-hi)", fontFamily:"var(--mono)" }}>{t.name}</td>
              <td><span className={`badge ${t.severity}`}>{t.severity}</span></td>
              <td style={{ color:"var(--cyan)", fontSize:10 }}>{t.source}</td>
              <td style={{ color:"var(--txt-lo)", fontSize:10 }}>{t.type}</td>
              <td style={{ color:"var(--purple)", fontSize:10 }}>{t.mitre}</td>
              <td>
                <span className={`badge ${t.status==="blocked"?"critical":t.status==="quarantine"?"high":t.status==="flagged"?"medium":"low"}`}>
                  {t.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function YaraPanel({ rules }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
      <div className="panel">
        <div className="panel-header">YARA RULE ENGINE · 7 ACTIVE RULES</div>
        <table className="data-table">
          <thead><tr><th>RULE NAME</th><th>HITS</th><th>LAST MATCH</th><th>SEVERITY</th></tr></thead>
          <tbody>
            {rules.map(r => (
              <tr key={r.name}>
                <td style={{ color:"var(--cyan)", fontFamily:"var(--mono)", fontSize:10 }}>rule:{r.name}</td>
                <td style={{ color: r.hits > 0 ? "var(--amber)" : "var(--txt-lo)" }}>{r.hits}</td>
                <td style={{ color:"var(--txt-lo)", fontSize:10 }}>{r.last}</td>
                <td><span className={`badge ${r.sev}`}>{r.sev}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="panel">
        <div className="panel-header">SAMPLE YARA RULE</div>
        <div className="terminal" style={{ height:180 }}>
          {`rule CobaltStrike_Beacon {
  meta:
    author = "NEXUS Sentinel"
    severity = "CRITICAL"
    description = "Detects Cobalt Strike Beacon in memory"
  strings:
    $mz = { 4D 5A }
    $s1 = "ReflectiveLoader" ascii
    $s2 = "%s as %s\\%s: %d"  ascii wide
    $s3 = { 68 58 A4 53 E5 }
  condition:
    $mz at 0 and 2 of ($s*)
}`.split('\n').map((l,i) => (
  <div key={i} className="terminal-line">
    <span className="t-gray">{String(i+1).padStart(2,'0')} </span>
    <span className={l.trim().startsWith('rule')||l.trim().startsWith('meta')||l.trim().startsWith('strings')||l.trim().startsWith('condition') ? 't-cyan' : l.includes('"') ? 't-amber' : 't-white'}>{l}</span>
  </div>
))}
        </div>
      </div>
    </div>
  );
}

function VTPanel({ input, setInput, onLookup, loading, result }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
      <div className="panel">
        <div className="panel-header">VIRUSTOTAL / ABUSEIPDB LOOKUP</div>
        <div className="panel-body">
          <div style={{ display:"flex", gap:8 }}>
            <input className="input-field" placeholder="Hash (MD5/SHA256), IP, or Domain..." value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key==="Enter" && onLookup()} />
            <button className="btn primary" onClick={onLookup} disabled={loading} style={{ whiteSpace:"nowrap" }}>
              {loading ? <><span className="spinner" /> Querying</> : "🔍 LOOKUP"}
            </button>
          </div>
        </div>
      </div>

      {result && (
        <div className="panel">
          <div className="panel-header">THREAT INTELLIGENCE RESULT</div>
          <div className="panel-body" style={{ display:"flex", flexDirection:"column", gap:10 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <div>
                <div style={{ fontSize:10, color:"var(--txt-lo)", marginBottom:4 }}>HASH / INDICATOR</div>
                <div style={{ color:"var(--cyan)", fontSize:11, fontFamily:"var(--mono)" }}>{result.hash.slice(0,48)}...</div>
              </div>
              <span className={`badge ${result.verdict==="MALICIOUS"?"critical":"low"}`} style={{ fontSize:13, padding:"6px 14px" }}>
                {result.verdict}
              </span>
            </div>
            <div className="grid-4">
              <div className="stat-card">
                <div className="stat-label">DETECTIONS</div>
                <div className="stat-val" style={{ color:"var(--red)", fontSize:18 }}>{result.detections}/{result.total}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">DETECTION RATE</div>
                <div className="stat-val" style={{ color:"var(--amber)", fontSize:18 }}>{Math.round(result.detections/result.total*100)}%</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">FIRST SEEN</div>
                <div className="stat-val" style={{ color:"var(--txt-mid)", fontSize:14 }}>{result.firstSeen}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">FAMILIES</div>
                <div style={{ marginTop:6, display:"flex", gap:4, flexWrap:"wrap" }}>
                  {result.families.map(f => <span key={f} className="badge medium">{f}</span>)}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function LiveLog({ logs, logRef }) {
  return (
    <div className="panel">
      <div className="panel-header">LIVE EVENT LOG <span style={{ color:"var(--green)", fontSize:10 }}>● STREAMING</span></div>
      <div className="terminal" ref={logRef} style={{ height:"calc(100vh - 280px)" }}>
        {logs.map((l, i) => {
          const cls = l.includes("⛔")||l.includes("BLOCKED")||l.includes("CRITICAL") ? "t-red"
                    : l.includes("⚠")||l.includes("HIGH")||l.includes("YARA") ? "t-amber"
                    : l.includes("✓")||l.includes("SENTINEL") ? "t-green"
                    : l.includes("ℹ")||l.includes("RECON") ? "t-cyan"
                    : "t-gray";
          return <div key={i} className={`terminal-line ${cls}`}>{l}</div>;
        })}
        <div className="terminal-line t-cyan cursor"> </div>
      </div>
    </div>
  );
}
