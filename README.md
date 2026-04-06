# ⬡ NEXUS Cyber Command Center

> Unified AI-orchestrated cybersecurity platform merging Sentinel v2, APA PenTest Agent, PyForensix v2, and PHANTOM ERASE v3.

## Modules

| Module | Description |
|--------|-------------|
| 🛡 **NEXUS SENTINEL v2** | Real-time threat monitoring, YARA engine, VirusTotal/AbuseIPDB lookups, live event log |
| ⚔ **APA PENTEST AGENT** | LangGraph-style 4-phase pipeline: Recon → Scan → Exploit → Report, MITRE heatmap |
| 🔬 **PYFORENSIX v2** | Process/network forensics, memory analysis, MITRE ATT&CK tagging, threat intel |
| 👁 **PHANTOM ERASE v3** | Username OSINT (28 platforms), data broker removal, dark web scan, GDPR letters, privacy score |
| ◈ **AI COMMAND** | Live Claude Sonnet AI — threat analysis, YARA authoring, CVE deep-dives, 8 quick ops |

## Stack

- **Frontend**: React 18 + Vite
- **Styling**: Custom CSS (JetBrains Mono + Orbitron, terminal/obsidian aesthetic)
- **AI**: Anthropic Claude Sonnet API (direct browser integration)
- **State**: React hooks (no external state lib)

## Setup

```bash
# Install dependencies
npm install

# Add your Anthropic API key
# Create .env.local:
echo "VITE_ANTHROPIC_API_KEY=sk-ant-..." > .env.local

# Update src/modules/AICommand.jsx — replace the fetch headers:
# headers: {
#   "Content-Type": "application/json",
#   "x-api-key": import.meta.env.VITE_ANTHROPIC_API_KEY,
#   "anthropic-version": "2023-06-01",
#   "anthropic-dangerous-direct-browser-access": "true",
# }

# Run dev server
npm run dev

# Build for production
npm run build
```

## AI Integration

The AI Command module uses the Anthropic API directly from the browser with a cybersecurity-specialized system prompt. Set context mode to match your active module:

- **General** → Full scope cybersecurity Q&A
- **Sentinel** → Threat detection focus  
- **PenTest** → Offensive security focus
- **Forensics** → DFIR focus
- **OSINT** → Privacy & intelligence focus

## Quick Ops (pre-built AI prompts)

1. IOC & Threat Actor Analysis
2. YARA Rule Generation
3. OSCP Pentest Methodology
4. Windows Memory Forensics Guide
5. CVE-2021-44228 (Log4Shell) Deep Dive
6. Ransomware MITRE ATT&CK Mapping
7. Personal Privacy Audit Checklist
8. Red Team Plan for West African SME

---
Built by Jah Kodjo | NEXUS Ecosystem | Village Man Brand
