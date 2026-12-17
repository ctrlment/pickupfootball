# Blueprint 001: Dedicated game server

## Goal

Let anyone play Pickup Football online from a plain link, with no Claude account.

## Plan

1. Add a WebSocket transport to the game that exposes the same room calls as the claude.ai room capability, used when the page is served from our server.
2. Write `server/server.js`: serve `index.html`, relay presence per room over `/ws`.
3. Run it as the `pickup` systemd service on the ZAP-Hosting VPS (ZAP Spark, Ashburn) on port 80 as `nobody` with `CAP_NET_BIND_SERVICE`.
4. Auto-deploy: a ZAP schedule on the VPS runs every 5 minutes, clones or pulls this repo, and reruns `server/install.sh` when `main` changes.

## Done when

- http://147.189.170.175 loads the game.
- Two phones can host and join a game with a code.
- A push to `main` is live within about 5 minutes.

## Later

- A domain name with HTTPS.
- Run the simulation on the server so a host leaving doesn't end the game.
