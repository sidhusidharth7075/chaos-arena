# CHAOS ARENA

A browser-based 3D multiplayer party game. Development is designed to happen entirely in GitHub Codespaces; no local installation is required.

## Phase 1 — 3D foundation

Current prototype includes:
- React + Vite + TypeScript
- React Three Fiber and Drei
- Rapier physics
- Cartoon-styled player and practice arena
- WASD movement, jump and sprint
- Orbit camera and simple obstacle course

## Cloud development

1. Open this repository on GitHub.
2. Select **Code → Codespaces → Create codespace on main**.
3. Wait for the devcontainer to install dependencies.
4. Start the preview from the Codespaces terminal with `npm run dev`.
5. Open the forwarded port 5173 in the browser.

The devcontainer runs in GitHub's cloud environment. No local server or local package installation is needed.

## Controls

| Input | Action |
|---|---|
| W / A / S / D | Move |
| Space | Jump |
| Shift | Sprint |
| Mouse drag | Orbit camera |

## Planned phases

1. 3D foundation
2. Cloudflare Workers + Durable Objects backend
3. Private four-player rooms and WebSocket sync
4. Obstacle Rush, Push Battle, Survival Arena
5. Character selection, lobby, results and polish
6. Four-browser multiplayer testing
7. Free-tier deployment

## Cost policy

Use only free tiers and open-source dependencies. Do not enable paid billing or upgrade resources. Stop if any free-tier quota is exhausted.

## Important prototype note

This is a Phase 1 local practice prototype. Multiplayer, authoritative server simulation, lobby, reconnection, and the three competitive game modes are not implemented yet.