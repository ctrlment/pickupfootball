# Blueprint 006: HTTPS and menu subtitles

## Goal

Serve the game over HTTPS so iPhones stop showing "Not Secure" and allow secure-only browser features, without buying a domain. Stop menu subtitles from being cut off.

## Plan

1. Use the free wildcard DNS name `147-189-170-175.sslip.io`, which resolves to the VPS IP.
2. Install Caddy from Debian in `server/install.sh`. Caddy gets a Let's Encrypt certificate for that name, renews it, serves HTTPS on 443 and proxies to the game.
3. Move the Node server to `127.0.0.1:8080` (`PORT` and `HOST` in `pickup.service`) so only Caddy is public.
4. Caddy redirects `http://147.189.170.175` to the HTTPS address so old links keep working.
5. WebSockets need no change: the page already picks `wss://` on HTTPS, and Caddy proxies upgrades.
6. Menu subtitles wrap to two lines instead of ending in "…"; the vs Claude subtitle is shortened.

## Done when

- https://147-189-170-175.sslip.io loads with a padlock.
- http://147.189.170.175 redirects there.
- Online play connects over `wss://`.
- No menu subtitle is cut off on an iPhone.

## Later

- A real domain name: add a site block for it to `server/Caddyfile`.
