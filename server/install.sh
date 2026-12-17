set -e
export DEBIAN_FRONTEND=noninteractive
if ! command -v node >/dev/null 2>&1 || ! command -v npm >/dev/null 2>&1; then apt-get update -y; apt-get install -y nodejs npm; fi
if ! command -v caddy >/dev/null 2>&1; then apt-get update -y; apt-get install -y caddy; fi
cd /opt/pf/repo/server
npm install --omit=dev --no-audit --no-fund
cp /opt/pf/repo/server/pickup.service /etc/systemd/system/pickup.service
systemctl daemon-reload
systemctl enable pickup
systemctl restart pickup
cp /opt/pf/repo/server/Caddyfile /etc/caddy/Caddyfile
systemctl enable caddy
systemctl restart caddy
date > /opt/pf/deployed
