import { useState, useRef, useEffect } from "react";

const PROCESSES = [
  { pid:4,    name:"System",         cpu:"0.0", mem:"0.1", status:"normal",    mitre:"-" },
  { pid:856,  name:"svchost.exe",    cpu:"0.2", mem:"1.2", status:"normal",    mitre:"-" },
  { pid:1204, name:"svchost.exe*",   cpu:"8.4", mem:"18.7",status:"suspicious",mitre:"T1003.001" },
  { pid:2048, name:"explorer.exe",   cpu:"1.1", mem:"4.3", status:"normal",    mitre:"-" },
  { pid:3309, name:"powershell.exe", cpu:"12.3",mem:"22.1",status:"critical",  mitre:"T1059.001" },
  { pid:4823, name:"a.exe",          cpu:"5.6", mem:"8.9", status:"critical",  mitre:"T1059.003" },
  { pid:5512, name:"chrome.exe",     cpu:"3.2", mem:"310.4",status:"normal",   mitre:"-" },
  { pid:6601, name:"cmd.exe",        cpu:"0.8", mem:"2.1", status:"suspicious",mitre:"T1059.003" },
];

const CONNECTIONS = [
  { pid:4823, proc:"a.exe",         laddr:"10.0.0.45:49200", raddr:"91.234.99.1:443",   state:"ESTABLISHED", flag:"C2" },
  { pid:3309, proc:"powershell.exe",laddr:"10.0.0.45:49201", raddr:"8.8.8.8:53",        state:"ESTABLISHED", flag:"DNS" },
  { pid:1204, proc:"svchost.exe",   laddr:"10.0.0.45:49202", raddr:"185.199.108.0:6667",state:"ESTABLISHED", flag:"IRC C2" },
  { pid:5512, proc:"chrome.exe",    laddr:"10.0.0.45:49203", raddr:"142.250.0.0:443",   state:"ESTABLISHED", flag:"-" },
  { pid:856,  proc:"svchost.exe",   laddr:"10.0.0.45:135",   raddr:"*:*",               state:"LISTEN",      flag:"-" },
];

const ARTIFACTS = [
  { type:"Registry",  key:"HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run", val:"a.exe → PERSISTENCE",  flag:"critical" },
  { type:"File",      key:"/tmp/a.exe",                      val:"SHA256: d3a8f9c... | Cobalt Strike",         flag:"critical" },
  { type:"Prefetch",  key:"C:\\Windows\\Prefetch\\CMD.EXE",  val:"Last executed: 14 times",                    flag:"medium" },
  { type:"EventLog",  key:"Security Event 4624",             val:"Logon Type 3 from 185.199.108.0",            flag:"high" },
  { type:"MFT",       key:"$MFT entry 0x8ABC",               val:"File created 00:14:22, deleted 00:15:01",    flag:"high" },
  { type:"Memory",    key:"PID 4823 heap dump",              val:"Base64 encoded shellcode detected",          flag:"critical" },
];

export default function PyForensix() {
  const [tab, setTab] = useState("processes");
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [scanType, setScanType] = useState("memory");
  const [output, setOutput] = useState([
    { t:"t-cyan",  m:"[FORENSIX] PyForensix v2.0 — Digital Forensics Engine" },
    { t:"t-green", m:"[FORENSIX] YARA engine loaded: 10 rules" },
    { t:"t-gray",  m:"[FORENSIX] Awaiting scan command..." },
  ]);
  const outRef = useRef(null);

  useEffect(() => {
    if (outRef.current) outRef.current.scrollTop = outRef.current.scrollHeight;
  }, [output]);

  const addOut = (lines) => setOutput(p => [...p, ...lines]);

  const runScan = async () => {
    setScanning(true); setProgress(0);
    const iv = setInterval(() => setProgress(p => Math.min(100, p + Math.random() * 8)), 200);

    const scanOutputs = {
      memory: [
        { t:"t-cyan",  m:"[MEM] Dumping process memory..." },
        { t:"t-green", m:"[MEM] ✓ PID 4823 (a.exe) — 91.2 MB dumped" },
        { t:"t-red",   m:"[MEM] ⚠ Shellcode detected in heap at 0x00401000" },
        { t:"t-amber", m:"[MEM] ⚠ YARA: CobaltStrike_Beacon → PID 4823" },
        { t:"t-red",   m:"[MEM] ⚠ LSASS access from PID 1204 (credential theft)" },
        { t:"t-green", m:"[MEM] ✓ Memory scan complete — 3 threats found" },
      ],
      network: [
        { t:"t-cyan",  m:"[NET] Capturing network traffic (Scapy)..." },
        { t:"t-red",   m:"[NET] ⚠ IRC C2 traffic → 185.199.108.0:6667 (PID 1204)" },
        { t:"t-amber", m:"[NET] ⚠ Suspicious HTTPS → 91.234.99.1:443 (PID 4823)" },
        { t:"t-green", m:"[NET] ✓ DNS queries: 147 total, 3 suspicious" },
        { t:"t-cyan",  m:"[NET] Packet capture saved: forensix_cap_001.pcap" },
        { t:"t-green", m:"[NET] ✓ Network analysis complete" },
      ],
      disk: [
        { t:"t-cyan",  m:"[DISK] Analyzing file system artifacts..." },
        { t:"t-amber", m:"[DISK] ⚠ Suspicious prefetch: a.exe (14 executions)" },
        { t:"t-red",   m:"[DISK] ⚠ Registry Run key: a.exe (persistence)" },
        { t:"t-amber", m:"[DISK] ⚠ Deleted file recovered: payload.ps1" },
        { t:"t-green", m:"[DISK] ✓ MFT analysis: 12,847 entries processed" },
        { t:"t-green", m:"[DISK] ✓ Disk forensics complete — 4 artifacts found" },
      ],
    };

    setTimeout(() => clearInterval(iv), 2400);
    for (let i = 0; i < (scanOutputs[scanType]||scanOutputs.memory).length; i++) {
      await new Promise(r => setTimeout(r, 420));
      addOut([(scanOutputs[scanType]||scanOutputs.memory)[i]]);
    }
    setScanning(false);
  };

  return (
    <div style={{ display:"flex", flexDirection:"column", height:"100%", overflow:"hidden" }}>
      <div className="mod-header">
        <div className="mod-title">
          <span className="mod-icon">🔬</span>
          <div>
            <div className="mod-name">PYFORENSIX v2.0</div>
            <div className="mod-desc">DIGITAL FORENSICS · MEMORY ANALYSIS · MITRE ATT&CK · SCAPY</div>
          </div>
        </div>
        <div className="mod-actions">
          <select className="input-field" style={{ width:140 }} value={scanType} onChange={e => setScanType(e.target.value)}>
            <option value="memory">Memory Scan</option>
            <option value="network">Network Cap</option>
            <option value="disk">Disk Analysis</option>
          </select>
          <button className="btn primary" onClick={runScan} disabled={scanning}>
            {scanning ? <><span className="spinner" /> SCANNING</> : "🔬 RUN SCAN"}
          </button>
        </div>
      </div>

      {scanning && (
        <div style={{ padding:"6px 20px", background:"var(--bg-deep)", borderBottom:"1px solid var(--border)" }}>
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4, fontSize:10, color:"var(--txt-lo)" }}>
            <span>SCANNING: {scanType.toUpperCase()}</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="prog-bar">
            <div className="prog-fill cyan" style={{ width:`${progress}%` }} />
          </div>
        </div>
      )}

      <div className="tab-bar">
        {["processes","network","artifacts","terminal","threat-intel"].map(t => (
          <button key={t} className={`tab ${tab===t?"active":""}`} onClick={() => setTab(t)}>{t.replace("-"," ")}</button>
        ))}
      </div>

      <div style={{ flex:1, overflow:"auto", padding:"16px 20px" }}>
        {tab === "processes" && (
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            <div className="grid-4">
              <div className="stat-card"><div className="stat-label">Total Processes</div><div className="stat-val" style={{ color:"var(--cyan)" }}>{PROCESSES.length}</div></div>
              <div className="stat-card"><div className="stat-label">Suspicious</div><div className="stat-val" style={{ color:"var(--amber)" }}>{PROCESSES.filter(p=>p.status==="suspicious").length}</div></div>
              <div className="stat-card"><div className="stat-label">Critical</div><div className="stat-val" style={{ color:"var(--red)" }}>{PROCESSES.filter(p=>p.status==="critical").length}</div></div>
              <div className="stat-card"><div className="stat-label">MITRE Tagged</div><div className="stat-val" style={{ color:"var(--purple)" }}>{PROCESSES.filter(p=>p.mitre!=="-").length}</div></div>
            </div>
            <div className="panel">
              <div className="panel-header">PROCESS TABLE</div>
              <table className="data-table">
                <thead><tr><th>PID</th><th>NAME</th><th>CPU%</th><th>MEM(MB)</th><th>STATUS</th><th>MITRE</th></tr></thead>
                <tbody>
                  {PROCESSES.map(p => (
                    <tr key={p.pid}>
                      <td style={{ color:"var(--txt-lo)" }}>{p.pid}</td>
                      <td style={{ color: p.status==="critical"?"var(--red)":p.status==="suspicious"?"var(--amber)":"var(--txt-hi)", fontFamily:"var(--mono)" }}>{p.name}</td>
                      <td style={{ color: parseFloat(p.cpu) > 5 ? "var(--amber)" : "var(--txt-mid)" }}>{p.cpu}</td>
                      <td style={{ color: parseFloat(p.mem) > 15 ? "var(--amber)" : "var(--txt-mid)" }}>{p.mem}</td>
                      <td><span className={`badge ${p.status==="critical"?"critical":p.status==="suspicious"?"high":"low"}`}>{p.status}</span></td>
                      <td style={{ color:"var(--purple)", fontSize:10 }}>{p.mitre}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "network" && (
          <div className="panel">
            <div className="panel-header">ACTIVE NETWORK CONNECTIONS</div>
            <table className="data-table">
              <thead><tr><th>PID</th><th>PROCESS</th><th>LOCAL ADDR</th><th>REMOTE ADDR</th><th>STATE</th><th>FLAG</th></tr></thead>
              <tbody>
                {CONNECTIONS.map((c,i) => (
                  <tr key={i}>
                    <td style={{ color:"var(--txt-lo)" }}>{c.pid}</td>
                    <td style={{ color: c.flag.includes("C2")?"var(--red)":"var(--txt-hi)", fontFamily:"var(--mono)" }}>{c.proc}</td>
                    <td style={{ color:"var(--txt-mid)", fontSize:10 }}>{c.laddr}</td>
                    <td style={{ color: c.flag.includes("C2")?"var(--red)":"var(--cyan)", fontSize:10 }}>{c.raddr}</td>
                    <td><span className={`badge ${c.state==="LISTEN"?"info":"medium"}`}>{c.state}</span></td>
                    <td>
                      {c.flag !== "-" ? <span className={`badge ${c.flag.includes("C2")?"critical":"medium"}`}>{c.flag}</span> : <span style={{ color:"var(--txt-lo)" }}>—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "artifacts" && (
          <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
            {ARTIFACTS.map((a,i) => (
              <div key={i} style={{
                background:"var(--bg-card)", border:"1px solid",
                borderColor: a.flag==="critical"?"rgba(255,23,68,0.4)":a.flag==="high"?"rgba(255,171,0,0.4)":"var(--border)",
                borderRadius:3, padding:"10px 14px",
              }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                  <div style={{ display:"flex", gap:8, alignItems:"center" }}>
                    <span className="badge info">{a.type}</span>
                    <span style={{ fontSize:10, color:"var(--cyan)", fontFamily:"var(--mono)" }}>{a.key}</span>
                  </div>
                  <span className={`badge ${a.flag}`}>{a.flag.toUpperCase()}</span>
                </div>
                <div style={{ fontSize:11, color:"var(--txt-mid)" }}>{a.val}</div>
              </div>
            ))}
          </div>
        )}

        {tab === "terminal" && (
          <div className="panel">
            <div className="panel-header">FORENSIX OUTPUT</div>
            <div className="terminal" ref={outRef} style={{ height:"calc(100vh - 320px)" }}>
              {output.map((l,i) => <div key={i} className={`terminal-line ${l.t}`}>{l.m}</div>)}
              {scanning && <div className="terminal-line t-cyan cursor"> </div>}
            </div>
          </div>
        )}

        {tab === "threat-intel" && (
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            <div className="panel">
              <div className="panel-header">THREAT INTEL INTEGRATIONS</div>
              <div className="panel-body" style={{ display:"flex", flexDirection:"column", gap:8 }}>
                {[
                  { name:"AbuseIPDB",    status:"connected", desc:"IP reputation & abuse reports" },
                  { name:"VirusTotal",   status:"connected", desc:"Multi-engine malware analysis" },
                  { name:"MalwareBazaar",status:"connected", desc:"Malware sample repository" },
                  { name:"MITRE ATT&CK", status:"connected", desc:"Adversary tactics & techniques" },
                  { name:"AlienVault OTX",status:"limited", desc:"Open threat exchange" },
                ].map(s => (
                  <div key={s.name} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"8px 0", borderBottom:"1px solid var(--border)" }}>
                    <div>
                      <div style={{ color:"var(--txt-hi)", fontSize:11, fontWeight:700 }}>{s.name}</div>
                      <div style={{ color:"var(--txt-lo)", fontSize:10, marginTop:2 }}>{s.desc}</div>
                    </div>
                    <span className={`badge ${s.status==="connected"?"low":"medium"}`}>{s.status}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
