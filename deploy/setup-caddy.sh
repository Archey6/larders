#!/usr/bin/env bash
# Run on the Lightsail instance (Ubuntu/Debian) as a user with sudo.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CADDYFILE_SRC="${SCRIPT_DIR}/Caddyfile"

if [[ ! -f "${CADDYFILE_SRC}" ]]; then
  echo "Missing ${CADDYFILE_SRC}"
  exit 1
fi

echo "Installing Caddy..."
sudo apt-get update -qq
sudo apt-get install -y debian-keyring debian-archive-keyring apt-transport-https curl

if [[ ! -f /usr/share/keyrings/caddy-stable-archive-keyring.gpg ]]; then
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' \
    | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' \
    | sudo tee /etc/apt/sources.list.d/caddy-stable.list
  sudo apt-get update -qq
fi

sudo apt-get install -y caddy

echo "Installing Caddyfile..."
sudo cp "${CADDYFILE_SRC}" /etc/caddy/Caddyfile
sudo caddy fmt --overwrite /etc/caddy/Caddyfile

echo "Opening firewall ports 80 and 443 (ufw, if active)..."
if command -v ufw >/dev/null 2>&1 && sudo ufw status | grep -q 'Status: active'; then
  sudo ufw allow 80/tcp
  sudo ufw allow 443/tcp
fi

echo "Starting Caddy..."
sudo systemctl enable caddy
sudo systemctl reload caddy || sudo systemctl restart caddy
sudo systemctl status caddy --no-pager

echo ""
echo "Done. Ensure:"
echo "  1. Namecheap A record: larders -> your Lightsail public IP"
echo "  2. Lightsail Networking: TCP 80 and 443 open"
echo "  3. pm2 app running: pm2 status (larders on port 3001)"
echo ""
echo "Then visit: https://larders.archey.io"
