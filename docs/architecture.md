# Architecture

## Game (`index.html`)

- One `requestAnimationFrame` loop: network, simulation step (host only), ball and rule checks, UI, animation, camera, render. Frame time is capped at 33 ms.
- Phases: presnap, live (pass, air, run), dead, replay, over.
- Routes are waypoint polylines, so receiver positions are predictable and the QB can lead throws exactly. Bullets fly at 1.12x base speed (21 yd/s), lobs at 0.78x on a high arc.
- Pass defense: defenders near the ball's low flight path get one try per throw to pick or tip it; at the landing spot a nearby defender can pick or break it up, and tight coverage lowers the catch chance. The landing ring turns red when a defender is in position.
- Defensive calls: man, press, zone, blitz, prevent. CPU QB scores receivers by how open the landing spot is and throws when the score clears a bar that drops over time.
- Saves in `localStorage`: `pf_team`, `pf_roster`, `pf_season`, `pf_career`, `pf_prefs`, `pf_ui`.

## Online

- Host-authoritative: the host's browser runs the only simulation. Guests send input and draw the host's snapshots.
- The game talks to a "room" with `join(name)`, `presence(patch)` and `peers()`. On claude.ai that is the artifact room capability. When the page is served by `server/server.js`, the same calls go over WebSocket.
- Host snapshot about every 30 ms (~1 KB): phase, score, downs, ball, all players, who controls whom, play, coverage, last message.
- Guest presence: joystick, sprint, heartbeat, and the last 8 button presses with a rising sequence number so none are lost.

## Server (`server/server.js`)

- Serves `index.html` at `/` and `GET /health`.
- WebSocket at `/ws`. Messages: `hello` (your peer id), `join` (room name), `p` (presence, relayed to the room), `left`.
- Up to 12 sockets per room, 90 messages per second per socket, 16 KB per message, pings every 15 s to drop dead sockets.

## vs Claude

- Before each down the page sends the situation to Claude through the artifact `sample` capability and gets back a play, target, lob or bullet and throw delay on offense, or a coverage on defense, plus a trash-talk line.
- Where `sample` is missing (the server copy), unavailable or slow, a built-in coach makes the call from down, distance and the player's throw tendencies.

## Online hub (server only)

- Players are identified by a random key kept in the browser; the server stores a hash-based id, a unique gamertag and an Elo rating in `/var/lib/pickup/league.json`.
- API: `POST /api/hello`, `/api/ping`, `/api/lobby`, `/api/game`, `/api/board`, `/api/result`.
- The host advertises open games every 3 s and reports results at game over; the server validates and updates ratings, records and the results feed.
