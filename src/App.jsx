import { useState, useEffect } from "react";
import Sentinel from "./modules/Sentinel";
import APAPentest from "./modules/APAPentest";
import PyForensix from "./modules/PyForensix";
import PhantomErase from "./modules/PhantomErase";
import AICommand from "./modules/AICommand";
import "./styles/global.css";

const NAV = [
  { id: "sentinel",  label: "SENTINEL",  icon: "🛡", sub: "Threat Monitor v2" },
  { id: "apa",       label: "APA",        icon: "⚔", sub: "PenTest Agent" },
  { id: "forensix",  label: "FORENSIX",   icon: "🔬", sub: "PyForensix v2" },
  { id: "phantom",   label: "PHANTOM",    icon: "👁", sub: "Erase v3" },
  { id: "ai",        label: "AI CMD",     icon: "◈", sub: "Claude Brain" },
];

export default function App() {
  const [active, setActive] = useState("sentinel");
  const [time, setTime] = useState(new Date());
  const [alerts, setAlerts] = useState(3);

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const modules = { sentinel: Sentinel, apa: APAPentest, forensix: PyForensix, phantom: PhantomErase, ai: AICommand };
  const Module = modules[active];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">⬡</div>
          <div>
            <div className="brand-name">NEXUS</div>
            <div className="brand-sub">CYBER COMMAND</div>
          </div>
        </div>
        <div className="sys-clock">
          <div className="clock-time">{time.toTimeString().slice(0,8)}</div>
          <div className="clock-date">{time.toDateString().toUpperCase()}</div>
        </div>
        <nav className="nav-list">
          {NAV.map(n => (
            <button key={n.id} className={`nav-item ${active === n.id ? "active" : ""}`} onClick={() => setActive(n.id)}>
              <span className="nav-icon">{n.icon}</span>
              <div className="nav-text">
                <span className="nav-label">{n.label}</span>
                <span className="nav-sub">{n.sub}</span>
              </div>
              {n.id === "sentinel" && alerts > 0 && <span className="nav-badge">{alerts}</span>}
              {active === n.id && <span className="nav-active-bar" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="status-row"><span className="dot green" />SYSTEMS NOMINAL</div>
          <div className="status-row"><span className="dot amber" />AI ENGINE READY</div>
          <div className="status-row"><span className="dot green" />NETWORK ACTIVE</div>
        </div>
      </aside>
      <main className="main-content">
        <Module setAlerts={setAlerts} />
      </main>
    </div>
  );
}
