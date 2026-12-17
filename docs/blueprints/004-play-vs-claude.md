# Blueprint 004: Play vs Claude

## Goal

A mode where Claude coaches the other team, so the player can take on Claude.

## Plan

1. Menu button "vs Claude" starts a game against the team Claude (CLD, orange and charcoal).
2. Before each down the page builds the situation (down, distance, yards to the end zone, score, drive, weather, last 6 results, the player's short and deep throw counts).
3. On the Claude version, it asks Claude through the artifact `sample` capability (quick model) for JSON:
   - offense: play index, target receiver role, lob or bullet, throw delay, flip, one trash-talk line;
   - defense: coverage and one trash-talk line.
4. Answers are validated; anything invalid, late (7 s) or unavailable falls back to the built-in coach.
5. The built-in coach (also used on the server, where `sample` doesn't exist): quick game near the goal line, shot plays on 3rd and long, quick throws after the player blitzes; on defense, zone or prevent against deep throwers, press or man against short throwers, man or blitz near the goal line.
6. The computer QB throws to Claude's chosen receiver at the chosen delay, or early under pressure.
7. Trash talk shows in the commentary line as "Claude: …", set as text.

## Done when

- A full game against Claude finishes with no errors, both with Claude answering and with the built-in coach.
