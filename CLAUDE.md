# Pickup Football

Rules for all work in this repository:

- No comments anywhere in code. Comments and documentation live only in `docs/`.
- Every piece of work needs a blueprint in `docs/blueprints/` and a tracking issue before it is done.
- Keep this file listing every file in `docs/`.

## Layout

- `index.html`: the whole game, one file, three.js r128 from cdnjs.
- `server/`: Node.js server that serves `index.html` and relays online play over WebSocket at `/ws`.

## Deploy

The ZAP-Hosting VPS (Debian 13, Ashburn, 147.189.170.175) checks `main` every 5 minutes through a ZAP schedule, pulls new commits and reruns `server/install.sh`. Pushing to `main` deploys. Caddy serves the game at https://147-189-170-175.sslip.io and proxies to Node on `127.0.0.1:8080`.

## Docs

- `docs/README.md`: what the game is, how to play, how to run it.
- `docs/architecture.md`: how the game and the online sync are built.
- `docs/blueprints/001-dedicated-server.md`: blueprint for the VPS game server and auto-deploy.
- `docs/blueprints/002-defensive-pass-rewards.md`: blueprint for in-flight picks, tips and tight-coverage breakups.
- `docs/blueprints/003-sync-claude-version.md`: blueprint for bringing the server copy up to the Claude version.
- `docs/blueprints/004-advanced-ui-customize.md`: blueprint for the advanced UI and Customize screen.
- `docs/blueprints/004-play-vs-claude.md`: blueprint for the vs Claude mode and its built-in fallback coach.
- `docs/blueprints/005-online-hub-leaderboard.md`: blueprint for gamertags, ratings, who's online, open games and the leaderboard.
- `docs/blueprints/006-https.md`: blueprint for HTTPS through Caddy on an sslip.io name, moving saved data from the old address, and the menu subtitle fix.
