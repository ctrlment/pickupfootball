# Blueprint 003: Bring the server copy up to the Claude version

## Problem

The Claude-hosted game gained features in another session (field goals, daily challenge, two-minute drill, coins and training, badges, camera options, commentary, multi-angle replays). The server at 147.189.170.175 still ran the older copy.

## Plan

1. Take the current Claude version of `index.html` as the base.
2. Re-apply the server pieces: the WebSocket room transport (`ON_SERVER`, `wsRoomApi`, `roomApi` fallback) and the `oInfo` online text.
3. Re-apply blueprint 002's landing-ring color, which the Claude version did not have.
4. Test online host and join against `server/server.js` locally, then push to `main`.

## Done when

- The server link shows the same features as the Claude version.
- Online lobby, start and in-game sync work over the server.
