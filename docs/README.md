# Pickup Football

A 3D pickup American football game for the phone browser: 7v7 or 3v3, solo against the computer, a seven-week season with player ratings, a daily challenge, a two-minute drill, or online with up to 6 friends, with gamertags, a skill-rated leaderboard, open games and a results feed on the server version. Field goals, coins and training, badges, camera options, commentary and replays.

## Play

- Online server: https://147-189-170-175.sslip.io (http://147.189.170.175 redirects there)
- Claude version: https://claude.ai/artifact/K31tJn2xakx3NWvBSeXAnR

## Run it yourself

```
cd server
npm install
PORT=8080 node server.js
```

Then open http://localhost:8080. Online play uses the same server through WebSocket at `/ws`.

## Deploy

Pushing to `main` deploys. The VPS pulls `main` every 5 minutes and reruns `server/install.sh`, which installs Node.js if needed, installs `ws`, and restarts the `pickup` systemd service.
