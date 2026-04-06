import { useState } from "react";

const MODULES = [
  { id:"username",  label:"Username Scanner",     icon:"👤", desc:"28-platform OSINT scan" },
  { id:"databroker",label:"Data Broker Opt-Outs", icon:"🗑", desc:"GDPR/CCPA removal requests" },
  { id:"darkweb",   label:"Dark Web Scanner",     icon:"🕸", desc:"Breach & paste monitoring" },
  { id:"legal",     label:"Legal Letter Gen",     icon:"⚖", desc:"GDPR/CCPA/DMCA templates" },
  { id:"privacy",   label:"Privacy Score",        icon:"🔒", desc:"Digital footprint analysis" },
  { id:"osint",     label:"OSINT Toolkit",        icon:"🔭", desc:"Metadata & recon tools" },
];

const PLATFORMS = [
  "Twitter/X","GitHub","Reddit","LinkedIn","Instagram","Facebook","TikTok","YouTube",
  "Telegram","Discord","HackerNews","Medium","Pinterest","Tumblr","Twitch","Steam",
  "Spotify","Last.fm","Flickr","DeviantArt","Behance","Dribbble","Patreon","OnlyFans",
  "Keybase","Gravatar","About.me","ProductHunt",
];

const BROKERS = [
  { name:"Spokeo",    risk:"high",   status:"active",   method:"Web form" },
  { name:"BeenVerified",risk:"high", status:"active",   method:"Email opt-out" },
  { name:"Whitepages",risk:"high",   status:"removed",  method:"Web form" },
  { name:"Intelius",  risk:"high",   status:"active",   method:"Mail/Fax" },
  { name:"ZabaSearch",risk:"medium", status:"pending",  method:"Web form" },
  { name:"PeopleFinder",risk:"medium",status:"removed", method:"Email" },
  { name:"US Search", risk:"medium", status:"active",   method:"Web form" },
  { name:"PeekYou",   risk:"low",    status:"removed",  method:"Web form" },
];

const BREACHES = [
  { source:"LinkedIn 2021",     date:"2021-04-03", records:"700M",  data:"Email, Phone, Job",    risk:"high" },
  { source:"Adobe 2013",        date:"2013-10-03", records:"153M",  data:"Email, Password Hash",  risk:"critical" },
  { source:"Canva 2019",        date:"2019-05-24", records:"137M",  data:"Email, Username, Name", risk:"medium" },
];

export default function PhantomErase() {
  const [active, setActive] = useState("username");
  const [username, setUsername] = useState("");
  const [scanResults, setScanResults] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [score, setScore] = useState(42);
  const [email, setEmail] = useState("");

  const runUsernamesScan = async () => {
    if (!username.trim()) return;
    setScanning(true); setScanResults(null);
    await new Promise(r => setTimeout(r, 1800));
    const results = PLATFORMS.map(p => ({
      platform: p,
      found: Math.random() > 0.45,
      url: `https://${p.toLowerCase().replace(/[^a-z]/g,"")}.com/${username}`,
    }));
    setScanResults(results);
    setScanning(false);
  };

  return (
    <div style={{ display:"flex", flexDirection:"column", height:"100%", overflow:"hidden" }}>
      <div className="mod-header">
        <div className="mod-title">
          <span className="mod-icon">👁</span>
          <div>
            <div className="mod-name">PHANTOM ERASE v3</div>
            <div className="mod-desc">OSINT · PRIVACY PROTECTION · DATA BROKER REMOVAL · DARK WEB</div>
          </div>
        </div>
        <div className="mod-actions">
          <div style={{ textAlign:"right" }}>
            <div style={{ fontSize:9, color:"var(--txt-lo)" }}>PRIVACY SCORE</div>
            <div style={{ fontFamily:"var(--display)", fontSize:20, color: score<40?"var(--red)":score<70?"var(--amber)":"var(--green)" }}>{score}/100</div>
          </div>
        </div>
      </div>

      <div style={{ display:"flex", gap:0, height:"100%", overflow:"hidden" }}>
        <div style={{ width:180, borderRight:"1px solid var(--border)", background:"var(--bg-deep)", flexShrink:0, overflow:"auto", padding:"8px 0" }}>
          {MODULES.map(m => (
            <button key={m.id} className={`nav-item ${active===m.id?"active":""}`} onClick={() => setActive(m.id)} style={{ width:"100%", flexDirection:"column", alignItems:"flex-start", padding:"10px 12px", gap:2 }}>
              <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                <span style={{ fontSize:14 }}>{m.icon}</span>
                <span style={{ fontSize:10, fontWeight:700, letterSpacing:1, color: active===m.id?"var(--cyan)":"var(--txt-mid)" }}>{m.label}</span>
              </div>
              <div style={{ fontSize:9, color:"var(--txt-lo)", paddingLeft:20 }}>{m.desc}</div>
              {active===m.id && <span className="nav-active-bar" />}
            </button>
          ))}
        </div>

        <div style={{ flex:1, overflow:"auto", padding:"16px 20px" }}>
          {active === "username" && (
            <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
              <div className="panel">
                <div className="panel-header">USERNAME / OSINT SCANNER · 28 PLATFORMS</div>
                <div className="panel-body">
                  <div style={{ display:"flex", gap:8 }}>
                    <input className="input-field" placeholder="Enter username to scan..." value={username} onChange={e => setUsername(e.target.value)} onKeyDown={e => e.key==="Enter" && runUsernamesScan()} />
                    <button className="btn primary" onClick={runUsernamesScan} disabled={scanning} style={{ whiteSpace:"nowrap" }}>
                      {scanning ? <><span className="spinner" /> SCANNING</> : "🔍 SCAN"}
                    </button>
                  </div>
                </div>
              </div>
              {scanning && (
                <div style={{ textAlign:"center", padding:30, color:"var(--cyan)" }}>
                  <div className="spinner" style={{ width:24, height:24, margin:"0 auto 12px" }} />
                  <div style={{ fontSize:11 }}>Scanning 28 platforms...</div>
                </div>
              )}
              {scanResults && (
                <>
                  <div className="grid-4">
                    <div className="stat-card"><div className="stat-label">Platforms Scanned</div><div className="stat-val" style={{ color:"var(--cyan)" }}>28</div></div>
                    <div className="stat-card"><div className="stat-label">Profiles Found</div><div className="stat-val" style={{ color:"var(--amber)" }}>{scanResults.filter(r=>r.found).length}</div></div>
                    <div className="stat-card"><div className="stat-label">Not Found</div><div className="stat-val" style={{ color:"var(--green)" }}>{scanResults.filter(r=>!r.found).length}</div></div>
                    <div className="stat-card"><div className="stat-label">Exposure Risk</div><div className="stat-val" style={{ color:"var(--red)", fontSize:14 }}>MEDIUM</div></div>
                  </div>
                  <div className="panel">
                    <div className="panel-header">SCAN RESULTS</div>
                    <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:6, padding:12 }}>
                      {scanResults.map(r => (
                        <div key={r.platform} style={{
                          padding:"7px 10px", borderRadius:3, border:"1px solid",
                          borderColor: r.found ? "rgba(255,171,0,0.4)" : "var(--border)",
                          background: r.found ? "rgba(255,171,0,0.06)" : "var(--bg-card)",
                          display:"flex", justifyContent:"space-between", alignItems:"center"
                        }}>
                          <span style={{ fontSize:10, color: r.found ? "var(--amber)" : "var(--txt-lo)" }}>{r.platform}</span>
                          <span style={{ fontSize:12 }}>{r.found ? "✓" : "—"}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {active === "databroker" && (
            <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
              <div className="grid-4">
                <div className="stat-card"><div className="stat-label">Active Listings</div><div className="stat-val" style={{ color:"var(--red)" }}>5</div></div>
                <div className="stat-card"><div className="stat-label">Pending Removal</div><div className="stat-val" style={{ color:"var(--amber)" }}>1</div></div>
                <div className="stat-card"><div className="stat-label">Removed</div><div className="stat-val" style={{ color:"var(--green)" }}>3</div></div>
                <div className="stat-card"><div className="stat-label">Total Brokers</div><div className="stat-val" style={{ color:"var(--cyan)" }}>8</div></div>
              </div>
              <div className="panel">
                <div className="panel-header">DATA BROKER OPT-OUT STATUS</div>
                <table className="data-table">
                  <thead><tr><th>BROKER</th><th>RISK</th><th>STATUS</th><th>METHOD</th><th>ACTION</th></tr></thead>
                  <tbody>
                    {BROKERS.map(b => (
                      <tr key={b.name}>
                        <td style={{ color:"var(--txt-hi)" }}>{b.name}</td>
                        <td><span className={`badge ${b.risk}`}>{b.risk}</span></td>
                        <td><span className={`badge ${b.status==="removed"?"low":b.status==="pending"?"medium":"critical"}`}>{b.status}</span></td>
                        <td style={{ color:"var(--txt-lo)", fontSize:10 }}>{b.method}</td>
                        <td>
                          {b.status === "active" && <button className="btn danger" style={{ padding:"3px 8px", fontSize:9 }}>OPT-OUT</button>}
                          {b.status === "pending" && <button className="btn amber-btn" style={{ padding:"3px 8px", fontSize:9 }}>CHECK</button>}
                          {b.status === "removed" && <span style={{ color:"var(--green)", fontSize:10 }}>✓ DONE</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {active === "darkweb" && (
            <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
              <div className="panel">
                <div className="panel-header">EMAIL BREACH MONITOR</div>
                <div className="panel-body">
                  <div style={{ display:"flex", gap:8, marginBottom:12 }}>
                    <input className="input-field" placeholder="Enter email to check breaches..." value={email} onChange={e => setEmail(e.target.value)} />
                    <button className="btn primary" style={{ whiteSpace:"nowrap" }}>🕸 SCAN DARK WEB</button>
                  </div>
                </div>
              </div>
              <div className="panel">
                <div className="panel-header">KNOWN BREACH DATA</div>
                <div style={{ display:"flex", flexDirection:"column", gap:8, padding:12 }}>
                  {BREACHES.map((b,i) => (
                    <div key={i} style={{
                      background:"var(--bg-card)", border:"1px solid",
                      borderColor: b.risk==="critical"?"rgba(255,23,68,0.4)":b.risk==="high"?"rgba(255,171,0,0.4)":"var(--border)",
                      borderRadius:3, padding:"10px 12px",
                    }}>
                      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                        <span style={{ color:"var(--txt-hi)", fontWeight:700, fontSize:12 }}>{b.source}</span>
                        <span className={`badge ${b.risk}`}>{b.risk}</span>
                      </div>
                      <div style={{ display:"flex", gap:16, fontSize:10, color:"var(--txt-lo)" }}>
                        <span>📅 {b.date}</span>
                        <span>👥 {b.records} records</span>
                        <span>📦 {b.data}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {active === "legal" && (
            <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
              <div className="grid-3">
                {[
                  { t:"GDPR Erasure", sub:"Art. 17 Right to be Forgotten", badge:"EU", color:"var(--cyan)" },
                  { t:"CCPA Opt-Out", sub:"California Consumer Privacy Act", badge:"US", color:"var(--amber)" },
                  { t:"DMCA Takedown", sub:"Digital Millennium Copyright Act", badge:"DMCA", color:"var(--purple)" },
                ].map(l => (
                  <div key={l.t} className="panel" style={{ cursor:"pointer" }}>
                    <div className="panel-body" style={{ textAlign:"center", padding:20 }}>
                      <div style={{ fontSize:11, fontWeight:700, color:l.color, marginBottom:6, letterSpacing:1 }}>{l.t}</div>
                      <div style={{ fontSize:9, color:"var(--txt-lo)", marginBottom:12 }}>{l.sub}</div>
                      <span className="badge medium">{l.badge}</span>
                      <div style={{ marginTop:12 }}>
                        <button className="btn primary" style={{ fontSize:9, padding:"5px 12px" }}>GENERATE LETTER</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="panel">
                <div className="panel-header">GDPR LETTER TEMPLATE PREVIEW</div>
                <div className="terminal" style={{ height:180 }}>
                  {`Subject: Request for Erasure of Personal Data (GDPR Art. 17)

Dear Data Controller,

I am writing to request the immediate erasure of all personal data
you hold concerning me, pursuant to Article 17 of the General Data
Protection Regulation (EU) 2016/679.

I request that you:
  1. Erase all personal data relating to me without undue delay
  2. Confirm the completion of this erasure within 30 days
  3. Notify any third parties to whom data was disclosed

If you have any legitimate basis for retention, please provide this
in writing. Otherwise, failure to comply may result in a complaint
to the relevant supervisory authority.

Signed: [YOUR NAME]
Date: ${new Date().toLocaleDateString()}`.split('\n').map((l,i) => (
  <div key={i} className="terminal-line t-gray">{l}</div>
))}
                </div>
              </div>
            </div>
          )}

          {active === "privacy" && (
            <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
              <div style={{
                background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:4,
                padding:"24px", textAlign:"center",
              }}>
                <div style={{ fontSize:11, color:"var(--txt-lo)", letterSpacing:2, marginBottom:8 }}>PRIVACY SCORE</div>
                <div style={{ fontFamily:"var(--display)", fontSize:64, fontWeight:900, color: score<40?"var(--red)":score<70?"var(--amber)":"var(--green)", lineHeight:1 }}>{score}</div>
                <div style={{ fontSize:12, color:"var(--txt-lo)", marginTop:4 }}>/ 100 — MODERATE EXPOSURE</div>
                <div style={{ maxWidth:300, margin:"16px auto 0" }}>
                  <div className="prog-bar" style={{ height:8 }}>
                    <div className={`prog-fill ${score<40?"red":score<70?"amber":"green"}`} style={{ width:`${score}%` }} />
                  </div>
                </div>
              </div>
              <div className="grid-2">
                {[
                  { cat:"Social Media Exposure", score:35, issue:"12 profiles found across platforms" },
                  { cat:"Data Broker Listings",   score:25, issue:"5 active broker listings" },
                  { cat:"Dark Web Presence",      score:60, issue:"3 historical breaches detected" },
                  { cat:"Email Security",         score:55, issue:"SPF/DMARC not fully configured" },
                  { cat:"Search Engine Results",  score:45, issue:"Personal info indexed publicly" },
                  { cat:"Device Security",        score:70, issue:"2FA not enabled on 3 accounts" },
                ].map(c => (
                  <div key={c.cat} style={{ background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:3, padding:"10px 12px" }}>
                    <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                      <span style={{ fontSize:11, color:"var(--txt-hi)" }}>{c.cat}</span>
                      <span style={{ fontSize:12, fontWeight:700, color: c.score<40?"var(--red)":c.score<60?"var(--amber)":"var(--green)" }}>{c.score}</span>
                    </div>
                    <div style={{ fontSize:9, color:"var(--txt-lo)", marginBottom:5 }}>{c.issue}</div>
                    <div className="prog-bar">
                      <div className={`prog-fill ${c.score<40?"red":c.score<60?"amber":"green"}`} style={{ width:`${c.score}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {active === "osint" && (
            <div className="grid-2">
              {[
                { t:"Metadata Extractor", d:"Strip EXIF/metadata from images, PDFs", badge:"EXIF" },
                { t:"Email Validator",    d:"Verify email existence & MX records",   badge:"DNS" },
                { t:"IP Geolocation",     d:"MaxMind GeoIP2 with ASN/ISP info",      badge:"GEO" },
                { t:"Phone OSINT",        d:"Carrier lookup & number validation",     badge:"TEL" },
                { t:"Dorking Engine",     d:"Google/Bing automated dork generation",  badge:"DORK" },
                { t:"Wayback Capture",    d:"Internet Archive URL snapshot lookup",   badge:"WEB" },
              ].map(m => (
                <div key={m.t} className="panel">
                  <div className="panel-body" style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                    <div>
                      <div style={{ color:"var(--txt-hi)", fontSize:11, fontWeight:700, marginBottom:4 }}>{m.t}</div>
                      <div style={{ color:"var(--txt-lo)", fontSize:10 }}>{m.d}</div>
                    </div>
                    <div style={{ display:"flex", flexDirection:"column", gap:6, alignItems:"flex-end" }}>
                      <span className="badge medium">{m.badge}</span>
                      <button className="btn primary" style={{ fontSize:9, padding:"4px 10px" }}>LAUNCH</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
