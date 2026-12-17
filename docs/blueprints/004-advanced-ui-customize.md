# Blueprint 004: Advanced UI and Customize screen

## Problem

The Claude version got a restyled menu and a Customize screen. The server copy friends play on needs the same.

## Plan

1. Apply the same edits to `index.html`, leaving the WebSocket room transport untouched.
2. Customize screen, opened from the main menu and the pause screen: accent color, scoreboard style and size, commentary, joystick side, button size and visibility, vibration, screen shake, end zone text and color, ball color. Saved per device in `localStorage` as `pf_ui`.
3. Load the page in a headless browser, change settings, start a game, check for errors.
4. Push to `main` to deploy.

## Done when

- http://147.189.170.175 shows the Customize button and the new menu.
