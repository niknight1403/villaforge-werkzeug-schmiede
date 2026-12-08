# Architektur: Autonome Generator-Villa (VillaForge)

## 1. Systemkomponenten
- Tool-Generator: CLI-Modul zur Automatisierung von Build-Skripten.
- Test-und-Refactor-Agent: Überwacht npm test, führt Syntax-Bereinigungen durch.
- Monitoring-Agent: Schreibt Systemzustand in state.json.

## 2. Datenmodell (state.json)
{
  "status": "string",
  "last_run": "timestamp",
  "health_score": "number",
  "active_tasks": ["string"]
}

## 3. Architektur-Diagramm
[User] -> [CLI-Tool-Generator] -> [Repo-Build]
[Monitoring-Agent] -> (state.json) <- [Test-Agent]

## 4. Live-Ansicht (Dashboard)
- Start: `npm run live` (Port über `PORT`, Default 3000) → http://localhost:3000/
- Server: `src/live-server.js` (reines Node.js, keine Abhängigkeiten)
- Frontend: `public/live.html` — zeigt Status, Version, Tools, Git, Uptime
- Live-Updates: Server-Sent Events unter `/api/stream` (bei `state.json`-Änderung
  sofortiger Push), Snapshot unter `/api/state`, Health unter `/api/health`
- Test: `npm run test:live` (`tests/test-live.js`)

## 5. Deployment
- GitHub-Integration via Token.
- Validierung: npm test (Exit 0) vor jedem Commit.
## Projekt-Check
Mit `npm run tool:generate -- projekt-check` wird das Werkzeug in `tools/` installiert.
`node tools/projekt-check.js /pfad/zum/projekt` liest Build- und Testskripte
aus der package.json. Die Skripte werden aufgelistet, ihre Ausführung ist ein
separater Schritt. Ohne Pfad wird das aktuelle Verzeichnis geprüft.
Das Dashboard zeigt den letzten Prüflauf einschließlich Lesefehlern.
