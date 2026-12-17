# Blueprint 005: Online hub and leaderboard

## Goal

Make the server version feel like an online game: names, rankings, who's on, and games you can drop into.

## Plan

1. Gamertags: each browser makes a random 24-character key stored in `localStorage` (`pf_key`). The server identifies the player by a hash of it (`pid`, 12 hex characters) and keeps a unique gamertag (3 to 16 letters, numbers, spaces, `_ . -`).
2. Skill rating: everyone starts at 1000. After an online game with players on both teams, Elo with K = 32 on team-average ratings updates everyone in the game.
3. Who's online: the page pings every 20 s; anyone seen in the last 45 s counts as online.
4. Open games: while hosting, the host advertises the code every 3 s unless it's private; entries expire after 10 s or when the game starts. Guests tap JOIN instead of typing the code.
5. Recent results: the last 30 results are kept; the latest shows under the title on the main menu.
6. Leaderboard screen, opened from a Leaderboard button on the main menu (server version only) or from Play online: top 50 by rating with W-L and points per game, your row pinned if you're lower, plus recent results.
7. Results are reported by the host at game over with a unique game id. The server checks that the reporter played, every player exists and was online in the last 3 minutes, the teams don't overlap and scores are 0 to 200.

## Server

- `POST /api/hello`, `/api/ping`, `/api/lobby`, `/api/game`, `/api/board`, `/api/result`, all JSON with the player's key in the body.
- Data in `/var/lib/pickup/league.json` (systemd `StateDirectory`), written at most every 3 s through a temp file and rename.
- 80 API requests per 10 s per IP.

## Limits

- The host reports the result, so a host could fake one. Fine among friends; hardening would mean running the game on the server.
- Only on the server version: the Claude version can't reach the server.

## Done when

- Two browsers can set gamertags, see each other online, see and join an open game, and a reported result updates the leaderboard and feed.
